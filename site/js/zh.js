/* ---------- условия задач на китайском: шаблон на английском → перевод, * это число или формула ---------- */
const ZHT=`Calculate *.=计算 $1。
Simplify *.=化简 $1。
What is *?=$1 等于多少？
Solve the system *, *. Find x.=解方程组 $1，$2，求 x。
Solve *.=解：$1。
Find the discriminant of *.=求方程 $1 的判别式。
Find the sum of the roots of *.=求方程 $1 的所有根之和。
Find the sum of the roots: *.=求方程 $1 的所有根之和。
How many subsets does a set with * elements have?=含有 $1 个元素的集合有多少个子集？
How many integer solutions does * have?=不等式 $1 有多少个整数解？
How many integers satisfy *?=满足 $1 的整数有多少个？
* students study Chinese, * study English and * study both. How many study at least one language?=$1 名学生学汉语，$2 名学英语，其中 $3 名两种都学。至少学一种语言的有多少人？
Find the domain of *.=求函数 $1 的定义域。
Which function is even?=下列函数中，哪个是偶函数？
Evaluate the integral of * from * to *.=求 $1 从 $2 到 $3 的定积分。
Evaluate *.=计算 $1。
f(x) = *, g(x) = *. Find f(g(*)).=已知 f(x) = $1，g(x) = $2，求 f(g($3))。
Find the minimum value of *.=求函数 $1 的最小值。
f(x) = *. Find f⁻¹(*).=已知 f(x) = $1，求 f⁻¹($2)。
Find the inverse of *.=求函数 $1 的反函数。
In an arithmetic sequence a₁ = *, d = *. Find the sum of the first * terms.=等差数列中，a₁ = $1，d = $2，求前 $3 项的和。
In a geometric sequence b₁ = *, q = *. Find *.=等比数列中，b₁ = $1，q = $2，求 $3。
In an arithmetic sequence *, *. Find d.=等差数列中，$1，$2，求公差 d。
Find the sum of the infinite geometric series with b₁ = *, q = *.=无穷等比数列中，b₁ = $1，q = $2，求各项之和。
A geometric sequence has b₁ = *, q = *. Find the sum of the first * terms.=等比数列中，b₁ = $1，q = $2，求前 $3 项的和。
The sum of the first n terms is Sₙ = *. Find *.=数列的前 n 项和 Sₙ = $1，求 $2。
sin α = * and α is in the second quadrant. Find cos α.=已知 sin α = $1，α 是第二象限角，求 cos α。
Find the period of *.=求函数 $1 的最小正周期。
α is acute and sin α = *. Find sin 2α.=已知 α 为锐角，sin α = $1，求 sin 2α。
Convert *° to radians.=把 $1° 化为弧度。
cos α = *. Find cos 2α.=已知 cos α = $1，求 cos 2α。
Two sides of a triangle are * and *, the angle between them is *°. Find the third side.=三角形的两边长为 $1 和 $2，夹角为 $3°，求第三边的长。
Two sides of a triangle are * and *, the angle between them is *°. Find the area.=三角形的两边长为 $1 和 $2，夹角为 $3°，求面积。
A side of length * is opposite a *° angle. Find the circumradius.=三角形中，长为 $1 的边所对的角为 $2°，求外接圆半径。
Find the dot product of a = * and b = *.=已知 a = $1，b = $2，求 a · b。
Vectors * and * are perpendicular. Find k.=向量 $1 与 $2 垂直，求 k。
Find the radius of the circle *.=求圆 $1 的半径。
Find the distance from * to the line *.=求点 $1 到直线 $2 的距离。
Find the length of the vector *.=求向量 $1 的模。
A line passes through * and *. Find its slope.=直线经过点 $1 和 $2，求斜率。
Find the slope of the line through * and *.=直线经过点 $1 和 $2，求斜率。
A triangle has base * cm and height * cm. Find its area in cm².=三角形的底为 $1 cm，高为 $2 cm，求面积（cm²）。
A circle has radius *; the line is * from its centre. Find the length of the chord.=圆的半径为 $1，圆心到直线的距离为 $2，求弦长。
A line has slope *. Find the slope of a perpendicular line.=直线的斜率为 $1，求与它垂直的直线的斜率。
Where does the line * cross the y-axis?=直线 $1 与 y 轴交点的纵坐标是多少？
Ellipse *. Find the distance from the centre to a focus.=椭圆 $1，求中心到焦点的距离。
Hyperbola *. Find the distance between its foci.=双曲线 $1，求焦距。
Find the focus of *.=求抛物线 $1 的焦点坐标。
A point lies on *. Find the sum of its distances to the foci.=点在椭圆 $1 上，求它到两焦点的距离之和。
Find the eccentricity of *.=求椭圆 $1 的离心率。
Find the asymptotes of *.=求双曲线 $1 的渐近线方程。
f(x) = *. Find f′(*).=已知 f(x) = $1，求 f′($2)。
At which x does f(x) = * have a local minimum?=函数 f(x) = $1 在 x 等于多少时取得极小值？
Find the slope of the tangent to * at x = *.=求曲线 $1 在 x = $2 处切线的斜率。
Find the maximum of *.=求函数 $1 的最大值。
Find the area under * from * to *.=求曲线 $1 与 x 轴在 x = $2 到 x = $3 之间围成的面积。
Find the area between * and *.=求 $1 与 $2 围成的图形的面积。
How many *-digit numbers can be made from * different non-zero digits without repetition?=用 $2 个不同的非零数字，可以组成多少个没有重复数字的 $1 位数？
* people each shake hands once with everyone else. How many handshakes?=$1 个人两两握手一次，一共握手多少次？
* people stand in a row and two of them must stand together. How many ways?=$1 个人站成一排，其中甲、乙两人必须相邻，有多少种排法？
A menu has * soups, * main courses and * drinks. How many different three-item lunches are there?=菜单上有 $1 种汤、$2 种主菜和 $3 种饮料，各选一种，有多少种不同的搭配？
In how many ways can * people be chosen from *?=从 $2 人中选出 $1 人，有多少种选法？
A box has * red and * blue balls. Two are drawn together. What is the probability both are red?=盒中有 $1 个红球和 $2 个蓝球，同时取出两个，都是红球的概率是多少？
Two dice are rolled. What is the probability that the sum is *?=同时掷两枚骰子，点数之和为 $1 的概率是多少？
In how many ways can * books be arranged in a row?=$1 本不同的书排成一排，有多少种排法？
Two independent events have probabilities * and *. What is the probability that both happen?=两个相互独立事件的概率分别为 $1 和 $2，两者同时发生的概率是多少？
The mean of * and x is *. Find x.=数据 $1，x 的平均数是 $2，求 x。
Find the median of *.=求数据 $1 的中位数。
Data have variance *. Every value is multiplied by * and increased by *. Find the new variance.=一组数据的方差为 $1，每个数乘以 $2 再加上 $3，求新数据的方差。
Heights in centimetres follow N(*, *). What share of people is between * and * cm?=身高（cm）服从正态分布 N($1, $2)，身高在 $3 到 $4 cm 之间的人约占多少？
Scores are normally distributed with μ = * and σ = *. What share is above *?=成绩服从正态分布，μ = $1，σ = $2，成绩高于 $3 的约占多少？
X follows N(*, *). Find σ.=X 服从正态分布 N($1, $2)，求 σ。
Find i*.=求 i$1。
Find the modulus of z = *.=求复数 z = $1 的模。
Find the real part of *.=求复数 $1 的实部。
z = *. Find z times its conjugate.=已知 z = $1，求 z 与其共轭复数的乘积。
Compute *.=计算 $1。
A cuboid has edges *, * and *. Find its diagonal.=长方体的棱长为 $1、$2、$3，求体对角线的长。
Find the volume of a sphere of radius *.=求半径为 $1 的球的体积。
A cone has base radius * and height *. Find its volume.=圆锥的底面半径为 $1，高为 $2，求体积。
A cone has base radius * and height *. Find the slant height.=圆锥的底面半径为 $1，高为 $2，求母线长。
The edges of a cube are multiplied by *. By what factor does the volume grow?=正方体的棱长扩大为原来的 $1 倍，体积扩大为原来的多少倍？
The normals of two planes are * and *. Find the angle between the planes.=两个平面的法向量为 $1 和 $2，求两平面的夹角。
A body starts from rest with acceleration * m/s². How far, in metres, does it go in * s?=物体由静止开始做匀加速运动，加速度为 $1 m/s²，$2 s 内的位移是多少米？
A body moves at * m/s with acceleration * m/s². Find its speed after * s, in m/s.=物体的初速度为 $1 m/s，加速度为 $2 m/s²，求 $3 s 后的速度（m/s）。
A stone falls for * s with no air resistance. From what height, in metres? g = 10 m/s².=石块自由下落 $1 s 落地，下落高度是多少米？g = 10 m/s²。
A car moving at * m/s brakes at * m/s². Find the stopping distance in metres.=汽车以 $1 m/s 行驶，刹车加速度大小为 $2 m/s²，求刹车距离（m）。
A cyclist rides * h at * km/h and then * h at * km/h. Find the total distance in km.=某人骑车先以 $2 km/h 行驶 $1 h，再以 $4 km/h 行驶 $3 h，求总路程（km）。
A ball is thrown horizontally at * m/s from a height of * m. How far away, in metres, does it land? g = 10 m/s².=小球从 $2 m 高处以 $1 m/s 水平抛出，求水平位移（m）。g = 10 m/s²。
A ball has horizontal velocity * m/s and vertical velocity * m/s. Find its speed in m/s.=小球的水平分速度为 $1 m/s，竖直分速度为 $2 m/s，求合速度的大小（m/s）。
A ball is thrown straight up at * m/s. After how many seconds does it return? g = 10 m/s².=小球以 $1 m/s 竖直上抛，经过多少秒回到抛出点？g = 10 m/s²。
A * N force acts on a * kg body against * N of friction. Find the acceleration in m/s².=质量为 $2 kg 的物体受到 $1 N 的拉力，摩擦力为 $3 N，求加速度（m/s²）。
A * kg ball moves at * m/s. Find its kinetic energy in joules.=质量为 $1 kg 的球以 $2 m/s 运动，求动能（J）。
A body falls from * m without friction. Find its speed at the ground in m/s. g = 10 m/s².=物体从 $1 m 高处自由下落，求落地速度（m/s）。g = 10 m/s²。
A * kg ball at * m/s sticks to a * kg ball at rest. Find their common speed in m/s.=质量为 $1 kg 的球以 $2 m/s 撞上静止的 $3 kg 的球并粘在一起，求共同速度（m/s）。
A spring with k = * N/m is stretched by * cm. Find the elastic force in newtons.=弹簧的劲度系数为 $1 N/m，伸长 $2 cm，求弹力（N）。
A * N force moves a box * m in its own direction. Find the work done in joules.=$1 N 的力使箱子沿力的方向移动 $2 m，求做的功（J）。
A body has density * kg/m³ and volume * m³. Find its mass in kilograms.=物体的密度为 $1 kg/m³，体积为 $2 m³，求质量（kg）。
A * kg cart at * m/s couples to a * kg cart at rest. Find the common speed in m/s.=质量为 $1 kg 的小车以 $2 m/s 撞上静止的 $3 kg 的小车并连在一起，求共同速度（m/s）。
A * kg cart moves at * m/s and a * kg load drops onto it. Find the common speed in m/s.=质量为 $1 kg 的小车以 $2 m/s 运动，$3 kg 的重物竖直落到车上，求共同速度（m/s）。
A * kg person jumps off a * kg boat at * m/s. How fast, in m/s, does the boat move?=质量为 $1 kg 的人以 $3 m/s 从静止的 $2 kg 的小船上跳出，求船的速度大小（m/s）。
A * kg ball hits a wall at * m/s and bounces back at the same speed in * s. Find the force in N.=质量为 $1 kg 的球以 $2 m/s 撞墙后以相同的速率弹回，作用时间为 $3 s，求平均作用力（N）。
A * kg body moves at * m/s. Find its momentum in kg·m/s.=质量为 $1 kg 的物体以 $2 m/s 运动，求动量（kg·m/s）。
A body moves in a circle of radius * m at * m/s. Find its acceleration in m/s².=物体以 $2 m/s 做半径为 $1 m 的匀速圆周运动，求向心加速度（m/s²）。
The distance between two bodies is multiplied by *. How does the gravitational force change?=两物体间的距离变为原来的 $1 倍，万有引力变为原来的多少？
A body makes one turn in * s. Find its angular velocity in rad/s.=物体每 $1 s 转一圈，求角速度（rad/s）。
A planet has * times the mass of Earth and twice the radius. Find g there in m/s². On Earth g = 10 m/s².=某行星的质量是地球的 $1 倍，半径是地球的 2 倍，求其表面的重力加速度（m/s²）。地球表面 g = 10 m/s²。
A force of * N acts on a charge of * C. Find the field strength in N/C.=电荷量为 $2 C 的电荷受到 $1 N 的电场力，求电场强度（N/C）。
A * μF capacitor is charged to * V. Find its charge in μC.=$1 μF 的电容器充电到 $2 V，求电荷量（μC）。
The voltage between two plates is * V and the gap is * m. Find the field strength in V/m.=两平行板间的电压为 $1 V，距离为 $2 m，求电场强度（V/m）。
A charge of * C moves through * V. How much work, in joules, does the field do?=$1 C 的电荷通过 $2 V 的电势差，电场力做功多少焦耳？
* Ω and * Ω resistors are in series with a * V source. Find the current in amperes.=$1 Ω 和 $2 Ω 的电阻串联后接在 $3 V 的电源上，求电流（A）。
* Ω and * Ω resistors are in parallel. Find the total resistance in ohms.=$1 Ω 和 $2 Ω 的电阻并联，求总电阻（Ω）。
A current of * A flows through a * Ω resistor. Find the power in watts.=$1 A 的电流通过 $2 Ω 的电阻，求功率（W）。
The distance between two point charges is multiplied by *. How does the force change?=两个点电荷之间的距离变为原来的 $1 倍，库仑力变为原来的多少？
A current of * A flows for * s. Find the charge in coulombs.=$1 A 的电流持续 $2 s，求通过的电荷量（C）。
A transformer has * primary turns at * V and * secondary turns. Find the secondary voltage in volts.=理想变压器原线圈 $1 匝，电压 $2 V，副线圈 $3 匝，求副线圈的电压（V）。
A battery has EMF * V and internal resistance * Ω; the load is * Ω. Find the current in amperes.=电源电动势为 $1 V，内阻为 $2 Ω，外电阻为 $3 Ω，求电流（A）。
A battery with EMF * V and internal resistance * Ω delivers * A. Find the voltage across the load in volts.=电源电动势为 $1 V，内阻为 $2 Ω，电流为 $3 A，求路端电压（V）。
A * W appliance runs for * hours. How much energy, in kWh, does it use?=功率为 $1 W 的电器工作 $2 小时，消耗多少千瓦时的电能？
A * m wire with * A is perpendicular to a * T field. Find the force in N.=长 $1 m 的导线通有 $2 A 的电流，垂直放在 $3 T 的磁场中，求安培力（N）。
A * m rod moves at * m/s across a * T field. Find the EMF in volts.=长 $1 m 的导体棒以 $2 m/s 垂直切割 $3 T 的磁场，求感应电动势（V）。
The magnetic flux grows from 0 to * Wb in * s. Find the induced EMF in volts.=磁通量在 $2 s 内从 0 增加到 $1 Wb，求感应电动势（V）。
A wave has frequency * Hz and wavelength * m. Find its speed in m/s.=波的频率为 $1 Hz，波长为 $2 m，求波速（m/s）。
An oscillation has period * s. Find its frequency in hertz.=振动的周期为 $1 s，求频率（Hz）。
A medium has refractive index *. Find the speed of light in it, in 10⁸ m/s. c = 3 · 10⁸ m/s.=介质的折射率为 $1，求光在其中的速度（10⁸ m/s）。c = 3 · 10⁸ m/s。
A person stands * m from a plane mirror. How many metres are they from their image?=某人站在平面镜前 $1 m 处，他与自己的像相距多少米？
A converging lens has focal length * cm. An object is * cm away. How far, in cm, is the image?=凸透镜的焦距为 $1 cm，物距为 $2 cm，求像距（cm）。
How many kilojoules are needed to heat * kg of water by * °C? c = * kJ/(kg·°C).=把 $1 kg 的水升温 $2 °C 需要多少千焦的热量？c = $3 kJ/(kg·°C)。
A gas at constant temperature is compressed * times. The pressure was * atm. Find the new pressure in atm.=温度不变时，气体的体积压缩为原来的 1/$1，原来的压强为 $2 atm，求现在的压强（atm）。
An engine takes in * J of heat and does * J of work. Find its efficiency in percent.=热机吸收 $1 J 的热量，做功 $2 J，求效率（%）。
Convert * °C to kelvins. Take 0 °C = 273 K.=把 $1 °C 换算成开尔文温度。取 0 °C = 273 K。
How many kilojoules are needed to melt * kg of ice at 0 °C? λ = * kJ/kg.=使 $1 kg 0 °C 的冰全部熔化需要多少千焦的热量？λ = $2 kJ/kg。
A gas receives * J of heat and does * J of work. By how many joules does its internal energy rise?=气体吸收 $1 J 的热量，对外做功 $2 J，内能增加多少焦耳？
A gas expands by * m³ at a pressure of * Pa. Find the work done in joules.=气体在 $2 Pa 的恒定压强下体积增大 $1 m³，求对外做的功（J）。
What is true for an ideal gas in an adiabatic process?=理想气体在绝热过程中，下列哪一项正确？
What is true for an ideal gas in a constant-volume process?=理想气体在等容过程中，下列哪一项正确？
What is true for an ideal gas in an isothermal process?=理想气体在等温过程中，下列哪一项正确？
The photon energy is * eV and the work function * eV. Find the maximum electron energy in eV.=光子能量为 $1 eV，逸出功为 $2 eV，求光电子的最大初动能（eV）。
The half-life is * days. What fraction of nuclei * after * days?=半衰期为 $1 天，经过 $3 天后，剩余的原子核占原来的几分之几？
How many neutrons are in a* * atom with mass number *? Atomic number *.=质量数为 $2、原子序数为 $3 的 $1 原子中有多少个中子？
How many outer-shell electrons does * have? Atomic number *.=$1 的原子序数为 $2，它的最外层有多少个电子？
What is the oxidation state of * in *?=$2 中 $1 的化合价是多少？
In which period is the element with * electrons?=含有 $1 个电子的元素位于第几周期？
Which atom has the largest radius: *?=下列原子中半径最大的是哪个：$1？
Which atom has the largest radius?=下列原子中半径最大的是哪个？
What is the highest oxidation state of *?=$1 的最高正化合价是多少？
Which element is the most electronegative?=下列元素中电负性最大的是哪个？
Which substance has hydrogen bonds between its molecules?=下列物质中，分子间存在氢键的是哪个？
How many π bonds are there in a* * molecule?=一个 $1 分子中有多少个 π 键？
How many moles are in * g of *? M = * g/mol.=$1 g $2 的物质的量是多少摩尔？M = $3 g/mol。
Find the mass of * mol of * in grams. M = * g/mol.=求 $1 mol $2 的质量（g）。M = $3 g/mol。
* mol of salt is dissolved to make * L of solution. Find the concentration in mol/L.=将 $1 mol 盐溶解配成 $2 L 溶液，求物质的量浓度（mol/L）。
A solution contains * mol/L of HCl. Find its pH.=某盐酸的浓度为 $1 mol/L，求 pH。
What volume in litres do * mol of gas occupy at STP? Vm = * L/mol.=标准状况下，$1 mol 气体的体积是多少升？Vm = $2 L/mol。
* mL of a * mol/L solution is diluted to * mL. Find the new concentration in mol/L.=将 $1 mL $2 mol/L 的溶液稀释到 $3 mL，求稀释后的浓度（mol/L）。
* g of solution contains * g of salt. Find the mass fraction of salt in percent.=$1 g 溶液中含有 $2 g 盐，求溶质的质量分数（%）。
Find the mass percent of * in *.=求 $2 中 $1 的质量分数。
How many moles of H₂ react completely with * mol of O₂? 2H₂ + O₂ = 2H₂O.=与 $1 mol O₂ 完全反应需要多少摩尔 H₂？2H₂ + O₂ = 2H₂O。
Which gas forms when zinc reacts with hydrochloric acid?=锌与盐酸反应生成哪种气体？
Which precipitate forms when * and * are mixed?=$1 与 $2 溶液混合，生成哪种沉淀？
Which oxide forms an acid in water?=下列氧化物中，溶于水生成酸的是哪个？
Which gas turns limewater cloudy?=哪种气体能使澄清石灰水变浑浊？
What is the general formula of alkanes?=烷烃的通式是什么？
What is the ionic equation for * and *?=$1 与 $2 反应的离子方程式是哪个？
Which substance is written as a whole molecule in an ionic equation?=书写离子方程式时，下列哪种物质应写成化学式？
Which substance is the oxidant in *?=反应 $1 中，氧化剂是哪种物质？
How many electrons does * lose to become *?=一个 $1 原子变成 $2 时失去多少个电子？
Which reaction is not a redox reaction?=下列反应中，不属于氧化还原反应的是哪个？
Electrolysis of water gives * L of hydrogen. How many litres of oxygen are formed?=电解水得到 $1 L 氢气，同时生成多少升氧气？
Electrolysis of water gives * L of oxygen. How many litres of hydrogen are formed?=电解水得到 $1 L 氧气，同时生成多少升氢气？
What does iron form with hot chlorine?=铁在氯气中加热，生成什么？
What does iron form with hydrochloric acid?=铁与盐酸反应，生成什么？
What does iron form with CuSO₄ solution?=铁与 CuSO₄ 溶液反应，生成什么？
Which oxide reacts with both acids and alkalis?=下列氧化物中，既能与酸又能与碱反应的是哪个？
What is used to detect Fe³⁺ in solution?=检验溶液中的 Fe³⁺ 用什么试剂？
* mL of HCl is neutralised by * mL of * mol/L NaOH. Find the HCl concentration in mol/L.=中和 $1 mL 盐酸用去 $2 mL $3 mol/L 的 NaOH 溶液，求盐酸的浓度（mol/L）。
[OH⁻] is * mol/L. Find the pH at 25 °C.=25 °C 时，溶液中 [OH⁻] = $1 mol/L，求 pH。
Which acid is weak?=下列酸中，哪个是弱酸？
A concentration falls from * to * mol/L in * min. Find the average rate in mol/(L·min).=浓度在 $3 min 内从 $1 降到 $2 mol/L，求平均反应速率（mol/(L·min)）。
What is the formula of an alkyne with * carbon atoms?=含 $1 个碳原子的炔烃的分子式是什么？
What is the formula of an alkene with * carbon atoms?=含 $1 个碳原子的烯烃的分子式是什么？
What is the formula of an alkane with * carbon atoms?=含 $1 个碳原子的烷烃的分子式是什么？
Which group do all alcohols have?=所有的醇都含有哪个官能团？
How many isomers does butane C₄H₁₀ have?=丁烷 C₄H₁₀ 有多少种同分异构体？
How many moles of O₂ are needed to burn 1 mol of *?=完全燃烧 1 mol $1 需要多少摩尔 O₂？
A = *, B = *. Find A ∩ B.=已知 A = $1，B = $2，求 A ∩ B。
f is even and increasing on [0, +∞), f(3) = 0. Solve f(x) < 0.=偶函数 f(x) 在 [0, +∞) 上单调递增，f(3) = 0，解不等式 f(x) < 0。
Sₙ = *. Find *.=已知 Sₙ = $1，求 $2。
sin α + cos α = *, 0 < α < π. Find sin α − cos α.=已知 sin α + cos α = $1，0 < α < π，求 sin α − cos α。
|a| = *, |b| = *, the angle between them is *°. Find |a − b|.=已知 |a| = $1，|b| = $2，a 与 b 的夹角为 $3°，求 |a − b|。
f(x) = * has exactly three zeros. Find the range of a.=函数 f(x) = $1 恰有三个零点，求 a 的取值范围。
A box has * red and * blue balls. Two are drawn. Find the probability that the colours differ.=盒中有 $1 个红球和 $2 个蓝球，任取两个，求颜色不同的概率。
The eccentricity of * is=椭圆 $1 的离心率是
z = *. Find z*.=已知 z = $1，求 z$2。
A cube with edge * is inscribed in a sphere. Find the surface area of the sphere.=棱长为 $1 的正方体内接于球，求球的表面积。
Light goes from glass (n = *) to air. Find the critical angle.=光从玻璃（n = $1）射向空气，求临界角。
Which ion gives a white precipitate with AgNO₃ that does not dissolve in nitric acid?=哪种离子与 AgNO₃ 生成不溶于硝酸的白色沉淀？
What is the pH of * mol/L HCl at 25 °C?=25 °C 时，$1 mol/L 盐酸的 pH 是多少？
How many structural isomers does * have?=$1 有多少种同分异构体？
Find *.=求 $1。`.split('\n').map(l=>{const i=l.search(/=(?=[^ ])/),e=l.slice(0,i),z=l.slice(i+1);return [new RegExp('^'+e.replace(/[.?+()[\]{}|^$\\]/g,'\\$&').replace('a* *','an? *').replace(/\*/g,'(.+?)')+'$'),z,e.replace(/\*/g,'').length]}).sort((a,b)=>b[2]-a[2]);
const zhC=new Map();
function zhQ(q){const e=q.e;if(!e||/[а-яё]/i.test(q.o.join('')))return '';if(zhC.has(e))return zhC.get(e);let r='';for(const [x,z] of ZHT){const m=e.match(x);if(m){r=z.replace(/\$(\d)/g,(_,n)=>(m[n]||'').trim()).replace(/(\d),(\d)/g,'$1.$2');break}}if(zhC.size>900)zhC.clear();zhC.set(e,r);return r}
/* английский: точка в дробях, an перед гласным звуком */
const enQ=e=>e.replace(/(\d),(?=\d)/g,'$1.').replace(/\b([Aa]) (?=(?:8|11|18|8\d)(?:[ .]|$)|[FNOS] atom|Al atom|[FNOS]₂? )/g,'$1n ');
