#!/bin/sh
# Checks that TIde can read a shell's environment, which is what makes ▶ Build see the same PATH and variables as the
# terminal (src-tauri/src/shell.rs, read_login_env). TIde asks the user's shell ($SHELL) to print its environment, trying
# these ways in order and using the first that answers:
#   <shell> -l -i -c "printf '__TIDE_ENV__'; env -0"   (as the terminal starts it; NUL-separated)
#   ... with only -l, only -i, or no options;  and with plain `env` in place of `env -0`.
# It answers when the output has the marker and a PATH.
#
#   scripts/verify-shell.sh                    the shell in $SHELL
#   scripts/verify-shell.sh /bin/zsh /usr/bin/fish   these shells
#   scripts/verify-shell.sh --all              every shell in /etc/shells
#   scripts/verify-shell.sh --find fasmg ...   also: is that program on the PATH the shell gives?
# Exits 0 when every shell answered, 1 when one didn't.
find_program=""
shells=""
while [ $# -gt 0 ]; do
  case "$1" in
    --find) find_program="$2"; shift 2 ;;
    --all) shells="$shells $(grep -v '^#' /etc/shells 2>/dev/null | grep -v nologin | grep -v '^$')"; shift ;;
    -h|--help) sed -n '2,15p' "$0"; exit 0 ;;
    *) shells="$shells $1"; shift ;;
  esac
done
[ -z "$shells" ] && shells="${SHELL:-/bin/sh}"

# Runs "$@" with no input, ended after 5 seconds when `timeout` is there.
run() { if command -v timeout >/dev/null 2>&1; then timeout 5 "$@" </dev/null 2>/dev/null; else "$@" </dev/null 2>/dev/null; fi; }

failed=0
for shell in $shells; do
  if [ ! -x "$shell" ]; then printf '%-28s FAIL  not an executable file\n' "$shell"; failed=1; continue; fi
  answered=""
  for options in "-l -i" "-l" "-i" ""; do
    for line in "printf '__TIDE_ENV__'; env -0" "printf '__TIDE_ENV__'; env"; do
      # shellcheck disable=SC2086
      out=$(run "$shell" $options -c "$line" | tr '\0' '\n')
      case "$out" in *__TIDE_ENV__*) ;; *) continue ;; esac
      path=$(printf '%s\n' "${out#*__TIDE_ENV__}" | sed -n 's/^PATH=//p' | head -n 1)
      [ -n "$path" ] || continue
      answered="$options|$line"; break 2
    done
  done
  if [ -z "$answered" ]; then
    printf '%-28s FAIL  gave no environment in any of the ways TIde tries (builds get TIde'"'"'s own PATH)\n' "$shell"
    failed=1; continue
  fi
  options=${answered%%|*}; line=${answered#*|}
  note=""
  if [ -n "$find_program" ]; then
    if printf '%s\n' "$path" | tr ':' '\n' | while read -r dir; do [ -x "$dir/$find_program" ] && exit 0; done; [ $? -eq 0 ]; then
      note="; $find_program is on its PATH"
    else
      note="; $find_program is NOT on its PATH"; failed=1
    fi
  fi
  how="${options:-no options}"
  case "$line" in *"env -0"*) ;; *) how="$how, plain env" ;; esac
  printf '%-28s ok    answers with %s%s\n' "$shell" "$how" "$note"
done
exit $failed
