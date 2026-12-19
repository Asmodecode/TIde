TI-BASIC commands
=================

Every command TIde knows, with its form and what it does. This page is generated from the editor's own help (``scripts/gen-reference.mjs``).

.. contents:: Sections
   :local:
   :depth: 1

Common commands
---------------

If
~~

.. code-block:: text

   If

Runs the next statement only when the condition is true. Followed by Then, it runs a block up to End.
Then
~~~~

.. code-block:: text

   Then

Opens a block after If. Close it with End.
Else
~~~~

.. code-block:: text

   Else

Runs the other half of an If … Then block.
For(
~~~~

.. code-block:: text

   For(variable,start,end,[step])

Counts the variable from start to end, running the loop body each time. Close with End.
**Parameters**

* ``variable``: Loop counter
* ``start``: First value
* ``end``: Last value
* ``step``: (optional) Amount added each time (default 1)

While
~~~~~

.. code-block:: text

   While

Repeats the block while the condition is true. Close with End.
Repeat
~~~~~~

.. code-block:: text

   Repeat

Repeats the block until the condition is true. Always runs once. Close with End.
End
~~~

.. code-block:: text

   End

Closes a Then, For, While, or Repeat block.
Lbl
~~~

.. code-block:: text

   Lbl

Names a spot that Goto and Menu( can jump to. Labels are 1–2 characters.
Goto
~~~~

.. code-block:: text

   Goto

Jumps to a Lbl in the same program.
Menu(
~~~~~

.. code-block:: text

   Menu(title,text,label,…)

Shows a menu and jumps to the label of the chosen item.
**Parameters**

* ``title``: Menu heading
* ``text``: Item text
* ``label``: Lbl to jump to

Pause
~~~~~

.. code-block:: text

   Pause

Waits for Enter. With a value, shows it first.
Return
~~~~~~

.. code-block:: text

   Return

Leaves this program and goes back to the caller.
Stop
~~~~

.. code-block:: text

   Stop

Ends this program and any program that called it.
DelVar
~~~~~~

.. code-block:: text

   DelVar

Deletes a variable to free memory.
Disp
~~~~

.. code-block:: text

   Disp

Prints values on the home screen, one per line.
Output(
~~~~~~~

.. code-block:: text

   Output(row,column,value)

Prints at a position on the home screen.
**Parameters**

* ``row``: 1–10 on CE, 1–8 on Plus
* ``column``: 1–26 on CE, 1–16 on Plus
* ``value``: Text or number

Input
~~~~~

.. code-block:: text

   Input

Asks for a value and stores it in the variable.
Prompt
~~~~~~

.. code-block:: text

   Prompt

Asks for each listed variable, one at a time.
ClrHome
~~~~~~~

.. code-block:: text

   ClrHome

Clears the home screen.
getKey
~~~~~~

.. code-block:: text

   getKey

The code of the key pressed, or 0 if none.
DispGraph
~~~~~~~~~

.. code-block:: text

   DispGraph

Shows the graph screen.
Line(
~~~~~

.. code-block:: text

   Line(x1,y1,x2,y2,[erase])

Draws a line between two points.
**Parameters**

* ``x1``: Start x
* ``y1``: Start y
* ``x2``: End x
* ``y2``: End y
* ``erase``: (optional) 0 erases the line

Circle(
~~~~~~~

.. code-block:: text

   Circle(x,y,radius)

Draws a circle.
**Parameters**

* ``x``: Center x
* ``y``: Center y
* ``radius``: Radius

Text(
~~~~~

.. code-block:: text

   Text(row,column,text)

Draws text at a pixel position.
**Parameters**

* ``row``: Pixel row
* ``column``: Pixel column
* ``text``: Text or number

Pxl-On(
~~~~~~~

.. code-block:: text

   Pxl-On(row,column)

Turns a pixel on.
**Parameters**

* ``row``: Pixel row
* ``column``: Pixel column

Pxl-Off(
~~~~~~~~

.. code-block:: text

   Pxl-Off(row,column)

Turns a pixel off.
**Parameters**

* ``row``: Pixel row
* ``column``: Pixel column

Pt-On(
~~~~~~

.. code-block:: text

   Pt-On(x,y,[mark])

Plots a point in graph coordinates.
**Parameters**

* ``x``: X
* ``y``: Y
* ``mark``: (optional) 1 dot, 2 box, 3 cross

ClrDraw
~~~~~~~

.. code-block:: text

   ClrDraw

Clears the graph screen.
abs(
~~~~

.. code-block:: text

   abs(value)

Absolute value.
**Parameters**

* ``value``: Number

int(
~~~~

.. code-block:: text

   int(value)

Rounds down to a whole number.
**Parameters**

* ``value``: Number

iPart(
~~~~~~

.. code-block:: text

   iPart(value)

Drops the fractional part.
**Parameters**

* ``value``: Number

fPart(
~~~~~~

.. code-block:: text

   fPart(value)

Keeps only the fractional part.
**Parameters**

* ``value``: Number

round(
~~~~~~

.. code-block:: text

   round(value,[digits])

Rounds to a number of decimal places.
**Parameters**

* ``value``: Number
* ``digits``: (optional) Decimal places (default 9)

min(
~~~~

.. code-block:: text

   min(a,b)

The smaller of two values.
**Parameters**

* ``a``: First value
* ``b``: Second value

max(
~~~~

.. code-block:: text

   max(a,b)

The larger of two values.
**Parameters**

* ``a``: First value
* ``b``: Second value

randInt(
~~~~~~~~

.. code-block:: text

   randInt(lower,upper,[count])

A random whole number between two limits, inclusive.
**Parameters**

* ``lower``: Lowest
* ``upper``: Highest
* ``count``: (optional) How many numbers

sum(
~~~~

.. code-block:: text

   sum(list,[start],[end])

Adds up the items of a list.
**Parameters**

* ``list``: List
* ``start``: (optional) First item
* ``end``: (optional) Last item

mean(
~~~~~

.. code-block:: text

   mean(list)

Average of a list.
**Parameters**

* ``list``: List

length(
~~~~~~~

.. code-block:: text

   length(string)

Number of characters in a string.
**Parameters**

* ``string``: String

sub(
~~~~

.. code-block:: text

   sub(string,start,length)

Part of a string.
**Parameters**

* ``string``: String
* ``start``: First character (1 is the first)
* ``length``: Characters to take

inString(
~~~~~~~~~

.. code-block:: text

   inString(string,find,[start])

Position of a substring, or 0 if absent.
**Parameters**

* ``string``: String to search
* ``find``: Substring
* ``start``: (optional) Where to begin

expr(
~~~~~

.. code-block:: text

   expr(string)

Evaluates a string as an expression.
**Parameters**

* ``string``: Expression text

dim(
~~~~

.. code-block:: text

   dim(list)

Size of a list or matrix.
**Parameters**

* ``list``: List or matrix

Fill(
~~~~~

.. code-block:: text

   Fill(value,list)

Sets every item of a list to one value.
**Parameters**

* ``value``: Value
* ``list``: List

augment(
~~~~~~~~

.. code-block:: text

   augment(a,b)

Joins two lists or matrices.
**Parameters**

* ``a``: First
* ``b``: Second

Control
-------

IS>(
~~~~

.. code-block:: text

   IS>(variable,value)

Adds 1 to the variable, then skips the next line if the result is greater than the value.
DS<(
~~~~

.. code-block:: text

   DS<(variable,value)

Subtracts 1 from the variable, then skips the next line if the result is less than the value.
Wait
~~~~

.. code-block:: text

   Wait seconds

Pauses for the given number of seconds (decimals allowed). CE only, OS 5.5 and later.
prgm
~~~~

.. code-block:: text

   prgmNAME

Runs another program, then continues here when it returns.
Screen and input
----------------

Ans
~~~

.. code-block:: text

   Ans

The result of the last expression evaluated. Faster than a variable and needs no storing.
Get(
~~~~

.. code-block:: text

   Get(variable)

Reads a variable from a connected CBL or CBR data logger.
Send(
~~~~~

.. code-block:: text

   Send(variable)

Sends a variable to a connected CBL or CBR data logger.
GetCalc(
~~~~~~~~

.. code-block:: text

   GetCalc(variable[,port])

Copies a variable from a calculator connected by cable.
DispTable
~~~~~~~~~

.. code-block:: text

   DispTable

Shows the table screen.
ClrTable
~~~~~~~~

.. code-block:: text

   ClrTable

Clears the table screen.
Drawing
-------

Pt-Off(
~~~~~~~

.. code-block:: text

   Pt-Off(x,y[,mark])

Erases a point in graph coordinates. Mark: 1 dot, 2 box, 3 cross.
Pt-Change(
~~~~~~~~~~

.. code-block:: text

   Pt-Change(x,y)

Toggles a point in graph coordinates.
Pxl-Change(
~~~~~~~~~~~

.. code-block:: text

   Pxl-Change(row,column)

Toggles a pixel.
pxl-Test(
~~~~~~~~~

.. code-block:: text

   pxl-Test(row,column)

1 if the pixel is on, 0 if it is off.
Horizontal
~~~~~~~~~~

.. code-block:: text

   Horizontal y

Draws a horizontal line across the graph at y.
Vertical
~~~~~~~~

.. code-block:: text

   Vertical x

Draws a vertical line across the graph at x.
Tangent(
~~~~~~~~

.. code-block:: text

   Tangent(expression,x)

Draws the tangent line to an expression at x.
DrawF
~~~~~

.. code-block:: text

   DrawF expression

Draws a function of X on the graph without storing it in Y=.
DrawInv
~~~~~~~

.. code-block:: text

   DrawInv expression

Draws the inverse of a function of X.
Shade(
~~~~~~

.. code-block:: text

   Shade(lower,upper[,xleft,xright,pattern,resolution])

Shades the area between two functions of X.
StorePic
~~~~~~~~

.. code-block:: text

   StorePic n

Saves the graph screen to picture n (0–9).
RecallPic
~~~~~~~~~

.. code-block:: text

   RecallPic n

Draws picture n over the graph screen.
StoreGDB
~~~~~~~~

.. code-block:: text

   StoreGDB n

Saves the graph settings and functions to graph database n (0–9).
RecallGDB
~~~~~~~~~

.. code-block:: text

   RecallGDB n

Restores graph database n.
Color
-----

TextColor(
~~~~~~~~~~

.. code-block:: text

   TextColor(color)

Sets the color of Text( on the graph screen. Colors are 10–24 or names like BLUE. CE only.
GraphColor(
~~~~~~~~~~~

.. code-block:: text

   GraphColor(function#,color)

Sets the color of a Y= function. CE only.
BackgroundOn
~~~~~~~~~~~~

.. code-block:: text

   BackgroundOn color

Fills the graph background with a color or an image (Image1–Image0). CE only.
BorderColor
~~~~~~~~~~~

.. code-block:: text

   BorderColor n

Sets the color of the border around the graph (1–4). CE only.
GridLine
~~~~~~~~

.. code-block:: text

   GridLine

Draws the graph grid as lines. CE only.
GridDot
~~~~~~~

.. code-block:: text

   GridDot

Draws the graph grid as dots. CE only.
Math
----

sin(
~~~~

.. code-block:: text

   sin(angle)

Sine of an angle, in the current angle mode.
cos(
~~~~

.. code-block:: text

   cos(angle)

Cosine of an angle, in the current angle mode.
tan(
~~~~

.. code-block:: text

   tan(angle)

Tangent of an angle, in the current angle mode.
asin(
~~~~~

.. code-block:: text

   sin⁻¹(value)

Inverse sine (arcsine).
acos(
~~~~~

.. code-block:: text

   cos⁻¹(value)

Inverse cosine (arccosine).
atan(
~~~~~

.. code-block:: text

   tan⁻¹(value)

Inverse tangent (arctangent).
sinh(
~~~~~

.. code-block:: text

   sinh(value)

Hyperbolic sine.
cosh(
~~~~~

.. code-block:: text

   cosh(value)

Hyperbolic cosine.
tanh(
~~~~~

.. code-block:: text

   tanh(value)

Hyperbolic tangent.
asinh(
~~~~~~

.. code-block:: text

   sinh⁻¹(value)

Inverse hyperbolic sine.
acosh(
~~~~~~

.. code-block:: text

   cosh⁻¹(value)

Inverse hyperbolic cosine.
atanh(
~~~~~~

.. code-block:: text

   tanh⁻¹(value)

Inverse hyperbolic tangent.
sqrt(
~~~~~

.. code-block:: text

   √(value)

Square root.
cuberoot(
~~~~~~~~~

.. code-block:: text

   ³√(value)

Cube root.
ln(
~~~

.. code-block:: text

   ln(value)

Natural logarithm (base e).
log(
~~~~

.. code-block:: text

   log(value)

Logarithm base 10.
logBASE(
~~~~~~~~

.. code-block:: text

   logBASE(value,base)

Logarithm in any base.
gcd(
~~~~

.. code-block:: text

   gcd(a,b)

Greatest common divisor of two whole numbers.
lcm(
~~~~

.. code-block:: text

   lcm(a,b)

Least common multiple of two whole numbers.
remainder(
~~~~~~~~~~

.. code-block:: text

   remainder(dividend,divisor)

Remainder of a division. Works on lists too.
not(
~~~~

.. code-block:: text

   not(value)

1 if the value is 0, otherwise 0.
real(
~~~~~

.. code-block:: text

   real(value)

Real part of a complex number.
imag(
~~~~~

.. code-block:: text

   imag(value)

Imaginary part of a complex number.
conj(
~~~~~

.. code-block:: text

   conj(value)

Complex conjugate.
angle(
~~~~~~

.. code-block:: text

   angle(value)

Polar angle of a complex number.
nDeriv(
~~~~~~~

.. code-block:: text

   nDeriv(expression,variable,value[,h])

Numeric derivative of an expression at a value.
fnInt(
~~~~~~

.. code-block:: text

   fnInt(expression,variable,lower,upper)

Numeric integral of an expression between two limits.
fMin(
~~~~~

.. code-block:: text

   fMin(expression,variable,lower,upper)

The value of the variable where the expression is smallest in the range.
fMax(
~~~~~

.. code-block:: text

   fMax(expression,variable,lower,upper)

The value of the variable where the expression is largest in the range.
solve(
~~~~~~

.. code-block:: text

   solve(expression,variable,guess[,{lower,upper}])

Finds where the expression equals 0, starting from a guess.
Sigma(
~~~~~~

.. code-block:: text

   Σ(expression,variable,start,end)

Adds the expression for each whole value of the variable from start to end.
piecewise(
~~~~~~~~~~

.. code-block:: text

   piecewise(value1,condition1[,value2,condition2…])

The value of the first true condition. CE only, OS 5.3 and later.
P>Rx(
~~~~~

.. code-block:: text

   P▶Rx(r,θ)

X coordinate of a polar point.
P>Ry(
~~~~~

.. code-block:: text

   P▶Ry(r,θ)

Y coordinate of a polar point.
R>Pr(
~~~~~

.. code-block:: text

   R▶Pr(x,y)

Distance r of a rectangular point from the origin.
R>Ptheta(
~~~~~~~~~

.. code-block:: text

   R▶Pθ(x,y)

Angle θ of a rectangular point.
Probability
-----------

rand
~~~~

.. code-block:: text

   rand[(count)]

A random number between 0 and 1, or a list of them. Store a number to rand to seed it.
randBin(
~~~~~~~~

.. code-block:: text

   randBin(trials,p[,count])

A random number of successes from a binomial distribution.
randNorm(
~~~~~~~~~

.. code-block:: text

   randNorm(mean,σ[,count])

A random number from a normal distribution.
randIntNoRep(
~~~~~~~~~~~~~

.. code-block:: text

   randIntNoRep(lower,upper[,count])

The whole numbers from lower to upper in random order, with no repeats.
randM(
~~~~~~

.. code-block:: text

   randM(rows,columns)

A matrix of random whole numbers from −9 to 9.
normalpdf(
~~~~~~~~~~

.. code-block:: text

   normalpdf(x[,mean,σ])

Normal probability density at x.
normalcdf(
~~~~~~~~~~

.. code-block:: text

   normalcdf(lower,upper[,mean,σ])

Normal probability between two bounds.
invNorm(
~~~~~~~~

.. code-block:: text

   invNorm(area[,mean,σ])

The value with the given area to its left under a normal curve.
invT(
~~~~~

.. code-block:: text

   invT(area,df)

The value with the given area to its left under a t curve.
tpdf(
~~~~~

.. code-block:: text

   tpdf(x,df)

Student t probability density at x.
tcdf(
~~~~~

.. code-block:: text

   tcdf(lower,upper,df)

Student t probability between two bounds.
Fpdf(
~~~~~

.. code-block:: text

   Fpdf(x,numerator df,denominator df)

F distribution probability density at x.
Fcdf(
~~~~~

.. code-block:: text

   Fcdf(lower,upper,numerator df,denominator df)

F distribution probability between two bounds.
binompdf(
~~~~~~~~~

.. code-block:: text

   binompdf(trials,p[,x])

Probability of exactly x successes in a binomial distribution.
binomcdf(
~~~~~~~~~

.. code-block:: text

   binomcdf(trials,p[,x])

Probability of x or fewer successes in a binomial distribution.
invBinom(
~~~~~~~~~

.. code-block:: text

   invBinom(area,trials,p)

Smallest number of successes with at least the given cumulative probability.
poissonpdf(
~~~~~~~~~~~

.. code-block:: text

   poissonpdf(μ,x)

Probability of exactly x events in a Poisson distribution.
poissoncdf(
~~~~~~~~~~~

.. code-block:: text

   poissoncdf(μ,x)

Probability of x or fewer events in a Poisson distribution.
geometpdf(
~~~~~~~~~~

.. code-block:: text

   geometpdf(p,x)

Probability that the first success is on trial x.
geometcdf(
~~~~~~~~~~

.. code-block:: text

   geometcdf(p,x)

Probability that the first success is on or before trial x.
ShadeNorm(
~~~~~~~~~~

.. code-block:: text

   ShadeNorm(lower,upper[,mean,σ])

Draws a normal curve and shades the area between two bounds.
Shade_t(
~~~~~~~~

.. code-block:: text

   Shade_t(lower,upper,df)

Draws a t curve and shades the area between two bounds.
ShadeF(
~~~~~~~

.. code-block:: text

   ShadeF(lower,upper,numerator df,denominator df)

Draws an F curve and shades the area between two bounds.
Lists and matrices
------------------

seq(
~~~~

.. code-block:: text

   seq(expression,variable,start,end[,step])

A list of the expression's values as the variable counts from start to end.
cumSum(
~~~~~~~

.. code-block:: text

   cumSum(list)

Running totals of a list or of a matrix's columns.
DeltaList(
~~~~~~~~~~

.. code-block:: text

   ΔList(list)

Differences between consecutive items of a list.
prod(
~~~~~

.. code-block:: text

   prod(list[,start,end])

Multiplies the items of a list together.
median(
~~~~~~~

.. code-block:: text

   median(list[,frequencies])

Middle value of a list.
stdDev(
~~~~~~~

.. code-block:: text

   stdDev(list[,frequencies])

Sample standard deviation of a list.
variance(
~~~~~~~~~

.. code-block:: text

   variance(list[,frequencies])

Sample variance of a list.
SortA(
~~~~~~

.. code-block:: text

   SortA(list[,list…])

Sorts a list in ascending order. Further lists are reordered to match.
SortD(
~~~~~~

.. code-block:: text

   SortD(list[,list…])

Sorts a list in descending order. Further lists are reordered to match.
ClrList
~~~~~~~

.. code-block:: text

   ClrList list[,list…]

Empties lists, setting their size to 0.
ClrAllLists
~~~~~~~~~~~

.. code-block:: text

   ClrAllLists

Empties every list in memory.
SetUpEditor
~~~~~~~~~~~

.. code-block:: text

   SetUpEditor [list,…]

Sets which lists the list editor shows. With no lists, restores L1–L6.
Select(
~~~~~~~

.. code-block:: text

   Select(xlist,ylist)

Lets the user pick points on a scatter plot and keeps only those in the two lists.
List>matr(
~~~~~~~~~~

.. code-block:: text

   List▶matr(list,…,matrix)

Builds a matrix whose columns are the lists.
Matr>list(
~~~~~~~~~~

.. code-block:: text

   Matr▶list(matrix,list,…)

Copies the columns of a matrix into lists.
det(
~~~~

.. code-block:: text

   det(matrix)

Determinant of a square matrix.
identity(
~~~~~~~~~

.. code-block:: text

   identity(size)

An identity matrix of the given size.
ref(
~~~~

.. code-block:: text

   ref(matrix)

Row-echelon form of a matrix.
rref(
~~~~~

.. code-block:: text

   rref(matrix)

Reduced row-echelon form of a matrix.
rowSwap(
~~~~~~~~

.. code-block:: text

   rowSwap(matrix,rowA,rowB)

A copy of the matrix with two rows swapped.
row+(
~~~~~

.. code-block:: text

   row+(matrix,rowA,rowB)

A copy of the matrix with row A added to row B.
Strings
-------

toString(
~~~~~~~~~

.. code-block:: text

   toString(value[,format])

Turns a number or expression into a string. CE only, OS 5.2 and later.
eval(
~~~~~

.. code-block:: text

   eval(expression)

Evaluates an expression, giving its value. Use with toString( to convert numbers. CE only.
Equ>String(
~~~~~~~~~~~

.. code-block:: text

   Equ▶String(Y-var,Str-var)

Copies an equation (such as Y1) into a string.
String>Equ(
~~~~~~~~~~~

.. code-block:: text

   String▶Equ(string,Y-var)

Stores a string as an equation (such as Y1).
Statistics
----------

1-Var Stats
~~~~~~~~~~~

.. code-block:: text

   1-Var Stats [list,frequencies]

Mean, standard deviation, quartiles and more for one list. Results go to the statistics variables.
2-Var Stats
~~~~~~~~~~~

.. code-block:: text

   2-Var Stats [xlist,ylist,frequencies]

Statistics for paired lists, including sums and correlation.
Med-Med
~~~~~~~

.. code-block:: text

   Med-Med [xlist,ylist,frequencies,regEQ]

Median-median line fit.
LinReg(ax+b)
~~~~~~~~~~~~

.. code-block:: text

   LinReg(ax+b) [xlist,ylist,frequencies,regEQ]

Linear regression in the form y=ax+b.
LinReg(a+bx)
~~~~~~~~~~~~

.. code-block:: text

   LinReg(a+bx) [xlist,ylist,frequencies,regEQ]

Linear regression in the form y=a+bx.
QuadReg
~~~~~~~

.. code-block:: text

   QuadReg [xlist,ylist,frequencies,regEQ]

Quadratic regression (y=ax²+bx+c).
CubicReg
~~~~~~~~

.. code-block:: text

   CubicReg [xlist,ylist,frequencies,regEQ]

Cubic regression.
QuartReg
~~~~~~~~

.. code-block:: text

   QuartReg [xlist,ylist,frequencies,regEQ]

Quartic regression.
LnReg
~~~~~

.. code-block:: text

   LnReg [xlist,ylist,frequencies,regEQ]

Logarithmic regression (y=a+b·ln x).
ExpReg
~~~~~~

.. code-block:: text

   ExpReg [xlist,ylist,frequencies,regEQ]

Exponential regression (y=a·bˣ).
PwrReg
~~~~~~

.. code-block:: text

   PwrReg [xlist,ylist,frequencies,regEQ]

Power regression (y=a·xᵇ).
Logistic
~~~~~~~~

.. code-block:: text

   Logistic [xlist,ylist,frequencies,regEQ]

Logistic regression.
SinReg
~~~~~~

.. code-block:: text

   SinReg [iterations,xlist,ylist,period,regEQ]

Sinusoidal regression.
Manual-Fit
~~~~~~~~~~

.. code-block:: text

   Manual-Fit [Y-var]

Lets the user fit a line to a scatter plot by hand.
Plot1(
~~~~~~

.. code-block:: text

   Plot1(type,xlist,ylist[,mark,color])

Sets up stat plot 1 and turns it on.
Plot2(
~~~~~~

.. code-block:: text

   Plot2(type,xlist,ylist[,mark,color])

Sets up stat plot 2 and turns it on.
Plot3(
~~~~~~

.. code-block:: text

   Plot3(type,xlist,ylist[,mark,color])

Sets up stat plot 3 and turns it on.
PlotsOn
~~~~~~~

.. code-block:: text

   PlotsOn [1,2,3]

Turns stat plots on: all of them, or the numbers given.
PlotsOff
~~~~~~~~

.. code-block:: text

   PlotsOff [1,2,3]

Turns stat plots off: all of them, or the numbers given.
Statistical tests
-----------------

Z-Test(
~~~~~~~

.. code-block:: text

   Z-Test(μ0,σ,list[,frequencies,alternative,draw])

Hypothesis test for a mean with a known σ.
T-Test
~~~~~~

.. code-block:: text

   T-Test μ0,list[,frequencies,alternative,draw]

Hypothesis test for a mean with an unknown σ.
2-SampZTest(
~~~~~~~~~~~~

.. code-block:: text

   2-SampZTest(σ1,σ2,list1,list2[,…])

Compares two means with known σ.
2-SampTTest
~~~~~~~~~~~

.. code-block:: text

   2-SampTTest list1,list2[,…]

Compares two means with unknown σ.
1-PropZTest(
~~~~~~~~~~~~

.. code-block:: text

   1-PropZTest(p0,successes,n[,alternative,draw])

Hypothesis test for one proportion.
2-PropZTest(
~~~~~~~~~~~~

.. code-block:: text

   2-PropZTest(x1,n1,x2,n2[,alternative,draw])

Compares two proportions.
ZInterval
~~~~~~~~~

.. code-block:: text

   ZInterval σ,list[,frequencies,level]

Confidence interval for a mean with a known σ.
TInterval
~~~~~~~~~

.. code-block:: text

   TInterval list[,frequencies,level]

Confidence interval for a mean with an unknown σ.
2-SampZInt(
~~~~~~~~~~~

.. code-block:: text

   2-SampZInt(σ1,σ2,list1,list2[,…])

Confidence interval for the difference of two means, known σ.
2-SampTInt
~~~~~~~~~~

.. code-block:: text

   2-SampTInt list1,list2[,…]

Confidence interval for the difference of two means, unknown σ.
1-PropZInt(
~~~~~~~~~~~

.. code-block:: text

   1-PropZInt(successes,n[,level])

Confidence interval for one proportion.
2-PropZInt(
~~~~~~~~~~~

.. code-block:: text

   2-PropZInt(x1,n1,x2,n2[,level])

Confidence interval for the difference of two proportions.
2-SampFTest
~~~~~~~~~~~

.. code-block:: text

   2-SampFTest list1,list2[,…]

Compares the variances of two samples.
LinRegTTest
~~~~~~~~~~~

.. code-block:: text

   LinRegTTest [xlist,ylist,frequencies,alternative,regEQ]

Tests the slope of a linear regression.
LinRegTInt
~~~~~~~~~~

.. code-block:: text

   LinRegTInt [xlist,ylist,frequencies,level,regEQ]

Confidence interval for the slope of a linear regression. CE and 84 Plus OS 2.30+.
ANOVA(
~~~~~~

.. code-block:: text

   ANOVA(list1,list2[,…])

One-way analysis of variance across several lists.
Graph settings
--------------

FnOn
~~~~

.. code-block:: text

   FnOn [function#,…]

Turns Y= functions on: all of them, or the numbers given.
FnOff
~~~~~

.. code-block:: text

   FnOff [function#,…]

Turns Y= functions off: all of them, or the numbers given.
GraphStyle(
~~~~~~~~~~~

.. code-block:: text

   GraphStyle(function#,style)

Sets how a Y= function is drawn (1 line, 2 thick, 3 shade above, 4 below, 5 path, 6 animate, 7 dotted).
AxesOn
~~~~~~

.. code-block:: text

   AxesOn [color]

Shows the graph axes.
AxesOff
~~~~~~~

.. code-block:: text

   AxesOff

Hides the graph axes.
GridOff
~~~~~~~

.. code-block:: text

   GridOff

Hides the graph grid.
LabelOn
~~~~~~~

.. code-block:: text

   LabelOn

Shows axis labels.
LabelOff
~~~~~~~~

.. code-block:: text

   LabelOff

Hides axis labels.
ExprOn
~~~~~~

.. code-block:: text

   ExprOn

Shows the function when tracing.
ExprOff
~~~~~~~

.. code-block:: text

   ExprOff

Hides the function when tracing.
ZStandard
~~~~~~~~~

.. code-block:: text

   ZStandard

Resets the window to −10…10 on both axes.
ZSquare
~~~~~~~

.. code-block:: text

   ZSquare

Adjusts the window so pixels are square and circles look round.
ZDecimal
~~~~~~~~

.. code-block:: text

   ZDecimal

Sets the window so each pixel is 0.1 wide.
ZTrig
~~~~~

.. code-block:: text

   ZTrig

Sets a window suited to trigonometric functions.
ZoomFit
~~~~~~~

.. code-block:: text

   ZoomFit

Adjusts Ymin and Ymax to fit the functions being graphed.
Modes
-----

Normal
~~~~~~

.. code-block:: text

   Normal

Shows numbers in normal notation.
Sci
~~~

.. code-block:: text

   Sci

Shows numbers in scientific notation.
Eng
~~~

.. code-block:: text

   Eng

Shows numbers in engineering notation.
Float
~~~~~

.. code-block:: text

   Float

Shows as many decimal places as needed.
Fix
~~~

.. code-block:: text

   Fix digits

Shows a fixed number of decimal places (0–9).
Radian
~~~~~~

.. code-block:: text

   Radian

Uses radians for angles.
Degree
~~~~~~

.. code-block:: text

   Degree

Uses degrees for angles.
Func
~~~~

.. code-block:: text

   Func

Graphs functions of X (Y=).
Param
~~~~~

.. code-block:: text

   Param

Graphs parametric equations.
Polar
~~~~~

.. code-block:: text

   Polar

Graphs polar equations.
Seq
~~~

.. code-block:: text

   Seq

Graphs sequences.
Full
~~~~

.. code-block:: text

   Full

Uses the full screen (no split).
Clock
-----

startTmr
~~~~~~~~

.. code-block:: text

   startTmr

The current clock time in seconds, to use with checkTmr(.
checkTmr(
~~~~~~~~~

.. code-block:: text

   checkTmr(start)

Seconds passed since a startTmr value.
getTime
~~~~~~~

.. code-block:: text

   getTime

The time as a list {hour,minute,second}.
getDate
~~~~~~~

.. code-block:: text

   getDate

The date as a list {year,month,day}.
getTmStr(
~~~~~~~~~

.. code-block:: text

   getTmStr(format)

The time as a string: 12 or 24 hour.
getDtStr(
~~~~~~~~~

.. code-block:: text

   getDtStr(format)

The date as a string: 1 M/D/Y, 2 D/M/Y, 3 Y/M/D.
setTime(
~~~~~~~~

.. code-block:: text

   setTime(hour,minute,second)

Sets the clock time (24-hour).
setDate(
~~~~~~~~

.. code-block:: text

   setDate(year,month,day)

Sets the clock date.
setTmFmt(
~~~~~~~~~

.. code-block:: text

   setTmFmt(format)

Sets how the time is shown: 12 or 24.
setDtFmt(
~~~~~~~~~

.. code-block:: text

   setDtFmt(format)

Sets how the date is shown: 1 M/D/Y, 2 D/M/Y, 3 Y/M/D.
timeCnv(
~~~~~~~~

.. code-block:: text

   timeCnv(seconds)

Splits a number of seconds into {days,hours,minutes,seconds}.
dayOfWk(
~~~~~~~~

.. code-block:: text

   dayOfWk(year,month,day)

Day of the week, from 1 (Sunday) to 7 (Saturday).
Finance
-------

npv(
~~~~

.. code-block:: text

   npv(rate,CF0,CFList[,CFFreq])

Net present value of a series of cash flows.
irr(
~~~~

.. code-block:: text

   irr(CF0,CFList[,CFFreq])

Internal rate of return of a series of cash flows.
bal(
~~~~

.. code-block:: text

   bal(npmt[,roundValue])

Loan balance after a number of payments, using the TVM variables.
SigmaPrn(
~~~~~~~~~

.. code-block:: text

   ΣPrn(pmt1,pmt2[,roundValue])

Principal paid between two payments, using the TVM variables.
SigmaInt(
~~~~~~~~~

.. code-block:: text

   ΣInt(pmt1,pmt2[,roundValue])

Interest paid between two payments, using the TVM variables.
dbd(
~~~~

.. code-block:: text

   dbd(date1,date2)

Days between two dates written as MM.DDYY or DDMM.YY.
Memory and programs
-------------------

Archive
~~~~~~~

.. code-block:: text

   Archive variable

Moves a variable to archive (flash) memory, where it survives RAM resets.
UnArchive
~~~~~~~~~

.. code-block:: text

   UnArchive variable

Moves a variable back to RAM so it can be used.
Asm(
~~~~

.. code-block:: text

   Asm(prgmNAME)

Runs an assembly program. Not needed on the CE, where assembly programs run directly.
AsmComp(
~~~~~~~~

.. code-block:: text

   AsmComp(prgmSOURCE,prgmTARGET)

Compiles a hex assembly program to binary. TI-84 Plus only.
OpenLib(
~~~~~~~~

.. code-block:: text

   OpenLib(library)

Opens a Flash application library for ExecLib.
ExecLib
~~~~~~~

.. code-block:: text

   ExecLib

Runs a routine from the library opened with OpenLib(.