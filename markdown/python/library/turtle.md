<!-- 원문: https://docs.python.org/3.15/library/turtle.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `turtle` — 거북이 그래픽

**소스 코드:** [Lib/turtle.py](https://github.com/python/cpython/tree/3.15/Lib/turtle.py)

---

거북이 별

turtle은 간단한 움직임을 반복하는 프로그램을 사용하여 복잡한 모양을 그릴 수 있습니다.

![거북이로 그린, 빨간 윤곽선을 가진 가는 뾰족한 살로 이루어진 노란색 별 모양.](../../../python/_images/turtle-star.png.webp)

x-y 평면의 (0, 0)에서 출발하는 로봇 거북이를 상상해보세요. `import turtle` 후에, `turtle.forward(15)` 명령을 내리면, 향하고 있는 방향으로 15픽셀 움직이고 (화면에서!), 움직이면서 선을 그립니다. `turtle.right(25)` 명령을 내리면, 제자리에서 시계 방향으로 25도 회전합니다.

거북이 그래픽은 1967년 [로고(Logo)에서 소개된 그리기 도구](https://en.wikipedia.org/wiki/Turtle_(robot))의 구현체입니다. 로고는 교육용 도구로 만들어졌으며, 즉각적이고 눈에 보이는 피드백 덕분에 학습자가 프로그래밍 개념을 접하는 효과적인 방법이 됩니다. 외부 라이브러리를 도입하지 않고 간단한 그래픽 출력을 만드는 편리한 방법이기도 합니다.

이 문서는 네 개의 주요 절로 구성됩니다:

- [자습서](#turtle-tutorial)은 거북이 그리기의 기초를 가르칩니다.
- [레퍼런스](#turtle-reference)는 이 모듈이 정의하는 함수, 메서드 및 클래스를 설명합니다.
- [방법 안내서](#turtle-howtos)는 특정 작업을 처리하는 방법을 자세히 설명합니다.
- [설명](#turtle-explanation)은 객체 지향 인터페이스에 대한 배경 지식을 제공합니다.

참고

거북이 그래픽에는 [`tkinter`](tkinter.md#module-tkinter "tkinter: Interface to Tcl/Tk for graphical user interfaces") [선택적 모듈](../glossary.md#term-optional-module)이 필요합니다. 윈도우와 macOS용 python.org 설치 프로그램에는 이 모듈이 포함되어 있지만, 일부 리눅스 배포판과 다른 플랫폼에서는 별도의 패키지로 제공할 수 있습니다. `import turtle`이 `_tkinter`를 언급하는 에러와 함께 실패하면, 배포자(즉, 여러분에게 파이썬을 제공한 주체)의 설명서를 찾아보세요. 학습자와 함께 거북이 그래픽을 사용할 계획이라면 이를 미리 확인하세요.

## 자습서

새로운 사용자는 여기에서 시작해야 합니다. 이 자습서에서는 거북이 그리기의 기초 몇 가지를 살펴봅니다.

### 거북이 환경 시작하기

파이썬 셸에서, `turtle` 모듈의 모든 객체를 임포트합니다:

```python
from turtle import *
```

`Standard library module '_tkinter' was not found` 에러가 발생하면, 시스템에 [`Tk 인터페이스 패키지`](tkinter.md#module-tkinter "tkinter: Interface to Tcl/Tk for graphical user interfaces")를 설치해야 합니다.

아직 아무것도 나타나지 않습니다. 거북이 창을 열려면, 거북이를 보이게 만드세요:

```python
showturtle()
```

새 창이 열리고, 가운데에 동쪽을 향하는 화살표로 표시되는 거북이가 있습니다.

### 기본 그리기

거북이를 앞으로 100걸음 보냅니다:

```python
forward(100)
```

거북이가 동쪽을 향해 그린 선이 보일 것입니다. 거북이가 왼쪽(반시계 방향)으로 120도 돌도록 방향을 바꾸세요:

```python
left(120)
```

계속해서 삼각형을 그려봅시다:

```python
forward(100)
left(120)
forward(100)
```

화살표로 표시되는 거북이를 조종함에 따라, 거북이가 가리키는 방향이 어떻게 달라지는지 확인해보세요.

이 명령들과 함께 `backward()`와 `right()`도 실험해보세요. 많은 명령에는 [`forward()`](#turtle.forward "turtle.forward")의 `fd()`처럼 더 짧은 별칭도 있습니다.

#### 펜 제어

색상(예를 들어, `color('blue')`)과 선의 너비(예를 들어, `width(3)`)를 바꾼 다음 다시 그려보세요.

펜을 들어 올려서 그리지 않고 거북이를 이동시킬 수도 있습니다. 움직이기 전에 `up()`을 호출하세요. 다시 그리기 시작하려면, `down()`을 사용하세요.

#### 거북이의 위치

거북이를 시작점으로 돌려보냅니다 (거북이가 화면 밖으로 사라졌을 때 유용합니다):

```python
home()
```

홈 위치는 거북이 화면의 중앙에 있습니다. 거북이의 x-y 좌표를 알아야 할 때는 다음과 같이 얻으세요:

```python
pos()
```

홈은 `(0, 0)`에 있습니다.

그리고 잠시 후에는, 새로 시작할 수 있도록 창을 지우는 것이 도움이 될 것입니다:

```python
clearscreen()
```

### 알고리즘적 패턴 만들기

루프를 사용하여, 기하학적 패턴을 만들어 낼 수 있습니다:

```python
for steps in range(100):
    for c in ('blue', 'red', 'green'):
        color(c)
        forward(steps)
        right(30)
```

물론, 이는 상상력에 의해서만 제한됩니다!

이 페이지의 맨 위에 있는 별 모양을 그려봅시다. 노란색으로 채워진 빨간색 선을 원합니다:

```python
color('red')
fillcolor('yellow')
```

`up()`과 `down()`이 선을 그릴지를 결정하는 것처럼, 채우기도 켜고 끌 수 있습니다:

```python
begin_fill()
```

다음으로 루프를 만듭니다:

```python
start = pos()

while True:
    forward(200)
    left(170)
    if distance(start) < 1:
        break
```

`distance(start) < 1`은 거북이가 시작 위치로 돌아왔는지 알 수 있는 좋은 방법입니다.

마지막으로, 채우기를 완료합니다:

```python
end_fill()
```

(채우기는 `end_fill()` 명령을 내릴 때만 실제로 이루어진다는 점에 유의하세요.)

## 레퍼런스

### 거북이 메서드와 함수

이 섹션의 대부분의 예제는 `turtle`이라는 Turtle 인스턴스를 참조합니다.

#### 이동과 그리기

**turtle.forward(*distance*)**

**turtle.fd(*distance*)**
  **매개변수:**
    **distance** – 숫자

  거북이가 향한 방향으로, 지정된 *distance*만큼 거북이를 앞으로 움직입니다.

  ```pycon
  >>> turtle.position()
  (0.00,0.00)
  >>> turtle.forward(25)
  >>> turtle.position()
  (25.00,0.00)
  >>> turtle.forward(-75)
  >>> turtle.position()
  (-50.00,0.00)
  ```

**turtle.back(*distance*)**

**turtle.bk(*distance*)**

**turtle.backward(*distance*)**
  **매개변수:**
    **distance** – 숫자

  거북이를 향한 방향과 반대로 *distance*만큼 뒤로 이동합니다. 거북이의 방향은 바뀌지 않습니다.

  ```pycon
  >>> turtle.position()
  (0.00,0.00)
  >>> turtle.backward(30)
  >>> turtle.position()
  (-30.00,0.00)
  ```

**turtle.right(*angle*)**

**turtle.rt(*angle*)**
  **매개변수:**
    **angle** – 숫자

  거북이를 지정된 *angle*만큼 오른쪽으로 돌립니다. 각도는 기본적으로 도 단위로 측정됩니다. 단위는 [`degrees()`](#turtle.degrees "turtle.degrees")나 [`radians()`](#turtle.radians "turtle.radians")로 변경할 수 있습니다. 방향이 측정되는 방식은 거북이 모드에 따라 다릅니다. [`mode()`](#turtle.mode "turtle.mode")를 참조하세요.

  ```pycon
  >>> turtle.heading()
  22.0
  >>> turtle.right(45)
  >>> turtle.heading()
  337.0
  ```

**turtle.left(*angle*)**

**turtle.lt(*angle*)**
  **매개변수:**
    **angle** – 숫자

  거북이를 지정된 *angle*만큼 왼쪽으로 돌립니다. 각도는 기본적으로 도 단위로 측정됩니다. 단위는 [`degrees()`](#turtle.degrees "turtle.degrees")나 [`radians()`](#turtle.radians "turtle.radians")로 변경할 수 있습니다. 방향이 측정되는 방식은 거북이 모드에 따라 다릅니다. [`mode()`](#turtle.mode "turtle.mode")를 참조하세요.

  ```pycon
  >>> turtle.heading()
  22.0
  >>> turtle.left(45)
  >>> turtle.heading()
  67.0
  ```

**turtle.goto(*x*, *y=None*)**

**turtle.setpos(*x*, *y=None*)**

**turtle.setposition(*x*, *y=None*)**
  **매개변수:**
    - **x** – 숫자나 숫자의 쌍/벡터
    - **y** – 숫자나 `None`

  거북이를 절대 위치로 이동합니다. *y*가 `None`이면, *x*는 좌표 쌍이나 [`Vec2D`](#turtle.Vec2D "turtle.Vec2D")(예를 들어 [`pos()`](#turtle.pos "turtle.pos")가 반환하는 것)여야 합니다. 펜이 내려져 있으면, 선이 그려집니다. 거북이의 방향은 바뀌지 않습니다.

  ```pycon
  >>> tp = turtle.pos()
  >>> tp
  (0.00,0.00)
  >>> turtle.goto(60,30)
  >>> turtle.pos()
  (60.00,30.00)
  >>> turtle.goto((20,80))
  >>> turtle.pos()
  (20.00,80.00)
  >>> turtle.goto(tp)
  >>> turtle.pos()
  (0.00,0.00)
  ```

**turtle.teleport(*x=None*, *y=None*, *, *fill_gap=False*)**
  **매개변수:**
    - **x** – 숫자나 `None`
    - **y** – 숫자나 `None`
    - **fill_gap** – 불리언

  거북이를 절대 위치로 순간 이동합니다. [`goto()`](#turtle.goto "turtle.goto")와 달리, 선이 그려지지 않습니다. *x*나 *y*가 주어지지 않으면, 해당 좌표는 그대로 유지됩니다. 거북이의 방향은 바뀌지 않습니다.

  거북이가 도형을 채우고 있으면, 순간 이동하기 전에 지금까지 그린 도형을 완료하고 채운 다음, 새 위치에서 채우기를 다시 시작합니다. 대신 하나의 도형을 계속 채우려면 `fill_gap=True`를 전달하세요. 그러면 순간 이동은 [`goto()`](#turtle.goto "turtle.goto")를 사용할 때처럼 도형의 변으로 간주됩니다.

  ```pycon
  >>> tp = turtle.pos()
  >>> tp
  (0.00,0.00)
  >>> turtle.teleport(60)
  >>> turtle.pos()
  (60.00,0.00)
  >>> turtle.teleport(y=10)
  >>> turtle.pos()
  (60.00,10.00)
  >>> turtle.teleport(20, 30)
  >>> turtle.pos()
  (20.00,30.00)
  ```

  버전 3.12에 추가.

**turtle.setx(*x*)**
  **매개변수:**
    **x** – 숫자

  거북이의 x 좌표를 *x*로 설정합니다. y 좌표는 바뀌지 않습니다.

  ```pycon
  >>> turtle.position()
  (0.00,240.00)
  >>> turtle.setx(10)
  >>> turtle.position()
  (10.00,240.00)
  ```

**turtle.sety(*y*)**
  **매개변수:**
    **y** – 숫자

  거북이의 y 좌표를 *y*로 설정합니다. x 좌표는 바뀌지 않습니다.

  ```pycon
  >>> turtle.position()
  (0.00,40.00)
  >>> turtle.sety(-10)
  >>> turtle.position()
  (0.00,-10.00)
  ```

**turtle.setheading(*to_angle*)**

**turtle.seth(*to_angle*)**
  **매개변수:**
    **to_angle** – 숫자

  거북이의 방향을 *to_angle*로 설정합니다. 다음은 도 단위로 나타낸 몇 가지 일반적인 방향입니다:

  | 표준 모드 | 로고 모드 |
  | --- | --- |
  | 0 - 동 | 0 - 북 |
  | 90 - 북 | 90 - 동 |
  | 180 - 서 | 180 - 남 |
  | 270 - 남 | 270 - 서 |

  ```pycon
  >>> turtle.setheading(90)
  >>> turtle.heading()
  90.0
  ```

**turtle.home()**
  거북이를 원점인 좌표 (0,0)으로 이동합니다. 거북이의 방향은 시작 방향으로 설정됩니다. 시작 방향은 거북이 모드에 따라 다릅니다. [`mode()`](#turtle.mode "turtle.mode")를 참조하세요.

  ```pycon
  >>> turtle.heading()
  90.0
  >>> turtle.position()
  (0.00,-10.00)
  >>> turtle.home()
  >>> turtle.position()
  (0.00,0.00)
  >>> turtle.heading()
  0.0
  ```

**turtle.circle(*radius*, *extent=None*, *steps=None*)**
  **매개변수:**
    - **radius** – 숫자
    - **extent** – 숫자나 `None`
    - **steps** – 정수나 `None`

  주어진 *radius*로 원을 그립니다. 중심은 거북이의 왼쪽으로 *radius* 단위만큼 떨어져 있습니다. 각도인 *extent*는 원의 어느 부분을 그릴지를 결정합니다. *extent*가 주어지지 않으면, 전체 원을 그립니다. *extent*가 완전한 원이 아니면, 호의 한 끝점이 현재 펜 위치입니다. *radius*가 양수이면 반시계 방향으로, 그렇지 않으면 시계 방향으로 호를 그립니다. 마지막으로 거북이의 방향이 *extent*만큼 변경됩니다.

  원은 내접하는 정다각형으로 근사되므로, *steps*는 사용할 단계 수를 결정합니다. 주어지지 않으면 자동으로 계산됩니다. 정다각형을 그리는 데 사용할 수 있습니다.

  ```pycon
  >>> turtle.home()
  >>> turtle.position()
  (0.00,0.00)
  >>> turtle.heading()
  0.0
  >>> turtle.circle(50)
  >>> turtle.position()
  (-0.00,0.00)
  >>> turtle.heading()
  0.0
  >>> turtle.circle(120, 180)  # 반원을 그립니다
  >>> turtle.position()
  (0.00,240.00)
  >>> turtle.heading()
  180.0
  ```

**turtle.dot()**

**turtle.dot(*size*)**

**turtle.dot(*color*, */*)**

**turtle.dot(*size*, *color*, */*)**

**turtle.dot(*size*, *r*, *g*, *b*, */*)**
  **매개변수:**
    - **size** – 양의 정수 또는 `None`
    - **color** – 색상 문자열이나 숫자 색상 튜플

  *color*를 사용하여 지름이 *size*인 원형 점을 그립니다. *size*가 주어지지 않으면, `pensize + 4`와 `2 * pensize` 중 더 큰 값이 사용됩니다. *color*가 주어지지 않으면, 현재 펜 색상이 사용됩니다.

  ```pycon
  >>> turtle.home()
  >>> turtle.dot()
  >>> turtle.fd(50); turtle.dot(20, "blue"); turtle.fd(50)
  >>> turtle.position()
  (100.00,-0.00)
  >>> turtle.heading()
  0.0
  ```

**turtle.stamp()**
  캔버스에 거북이 모양의 사본을 도장으로 찍고 그 id를 반환합니다. 도장은 현재 거북이 위치에 찍힙니다. 반환된 id는 [`clearstamp()`](#turtle.clearstamp "turtle.clearstamp")로 도장을 삭제하는 데 사용할 수 있습니다.

  ```pycon
  >>> turtle.color("blue")
  >>> stamp_id = turtle.stamp()
  >>> turtle.fd(50)
  ```

**turtle.clearstamp(*stampid*)**
  **매개변수:**
    **stampid** – 정수

  주어진 *stampid*의 도장을 삭제합니다. *stampid*는 이전 [`stamp()`](#turtle.stamp "turtle.stamp") 호출의 반환 값이어야 합니다.

  ```pycon
  >>> turtle.position()
  (150.00,-0.00)
  >>> turtle.color("blue")
  >>> astamp = turtle.stamp()
  >>> turtle.fd(50)
  >>> turtle.position()
  (200.00,-0.00)
  >>> turtle.clearstamp(astamp)
  >>> turtle.position()
  (200.00,-0.00)
  ```

**turtle.clearstamps(*n=None*)**
  **매개변수:**
    **n** – 정수나 `None`

  거북이의 도장 전부나 처음 또는 마지막 *n*개를 삭제합니다. *n*이 주어지지 않으면, 모든 도장을 삭제합니다. *n*이 양수이면, 처음 *n*개의 도장을 삭제합니다. *n*이 음수이면, 그 절댓값만큼 마지막 도장을 삭제합니다. 따라서 -2는 마지막 두 개를 삭제합니다.

  ```pycon
  >>> for i in range(8):
  ...     unused_stamp_id = turtle.stamp()
  ...     turtle.fd(30)
  >>> turtle.clearstamps(2)
  >>> turtle.clearstamps(-2)
  >>> turtle.clearstamps()
  ```

**turtle.undo()**
  마지막 거북이 동작을 실행 취소합니다. `undo()`를 반복적으로 호출하면 한 번에 한 동작씩 실행 취소합니다. 실행 취소할 수 있는 동작의 수는 실행 취소 버퍼의 크기로 정해집니다. [`setundobuffer()`](#turtle.setundobuffer "turtle.setundobuffer")를 참조하세요.

  ```pycon
  >>> for i in range(4):
  ...     turtle.fd(50); turtle.lt(80)
  ...
  >>> for i in range(8):
  ...     turtle.undo()
  ```

**turtle.speed(*speed=None*)**
  **매개변수:**
    **speed** – 정수, 문자열 또는 `None`

  거북이의 속도를 반환하거나 설정합니다. *speed*가 주어지지 않으면, 현재 속도를 반환합니다. 그렇지 않으면 거북이의 속도를 0에서 10까지의 정수로 설정합니다. 0.5보다 크고 10.5보다 작은 숫자는 가장 가까운 정수로 반올림됩니다. 다른 숫자는 속도를 0으로 설정합니다. 숫자 대신 다음 이름을 사용할 수도 있습니다:

  - “fastest”: 0
  - “fast”: 10
  - “normal”: 6
  - “slow”: 3
  - “slowest”: 1

  1에서 10까지의 속도는 선 그리기와 거북이 회전의 애니메이션을 점점 더 빠르게 만듭니다. 속도 0은 애니메이션이 없음을 의미합니다. [`forward()`](#turtle.forward "turtle.forward")와 [`back()`](#turtle.back "turtle.back")은 거북이가 점프하게 만들고, 마찬가지로 [`left()`](#turtle.left "turtle.left")와 [`right()`](#turtle.right "turtle.right")는 거북이가 즉시 회전하게 만듭니다.

  ```pycon
  >>> turtle.speed()
  3
  >>> turtle.speed('normal')
  >>> turtle.speed()
  6
  >>> turtle.speed(9)
  >>> turtle.speed()
  9
  ```

#### 거북이의 상태 보고

**turtle.position()**

**turtle.pos()**
  거북이의 현재 위치 (x,y)를 [`Vec2D`](#turtle.Vec2D "turtle.Vec2D") 벡터로 반환합니다.

  ```pycon
  >>> turtle.pos()
  (440.00,-0.00)
  ```

**turtle.towards(*x*, *y=None*)**
  **매개변수:**
    - **x** – 숫자 또는 숫자 쌍/벡터 또는 거북이 인스턴스
    - **y** – *x*가 숫자면 숫자, 그렇지 않으면 `None`

  거북이의 위치에서 (x,y)까지의 선의 각도를 반환합니다. *y*가 `None`이면, *x*는 좌표 쌍이나 [`Vec2D`](#turtle.Vec2D "turtle.Vec2D")(예를 들어 [`pos()`](#turtle.pos "turtle.pos")가 반환하는 것) 또는 다른 거북이여야 합니다. 각도는 거북이의 시작 방향에서부터 측정되며, 시작 방향은 거북이 모드에 따라 다릅니다. [`mode()`](#turtle.mode "turtle.mode")를 참조하세요.

  ```pycon
  >>> turtle.goto(10, 10)
  >>> turtle.towards(0,0)
  225.0
  ```

**turtle.xcor()**
  거북이의 x 좌표를 반환합니다.

  ```pycon
  >>> turtle.home()
  >>> turtle.left(50)
  >>> turtle.forward(100)
  >>> turtle.pos()
  (64.28,76.60)
  >>> print(round(turtle.xcor(), 5))
  64.27876
  ```

**turtle.ycor()**
  거북이의 y 좌표를 반환합니다.

  ```pycon
  >>> turtle.home()
  >>> turtle.left(60)
  >>> turtle.forward(100)
  >>> print(turtle.pos())
  (50.00,86.60)
  >>> print(round(turtle.ycor(), 5))
  86.60254
  ```

**turtle.heading()**
  거북이의 현재 방향을 반환합니다. 값은 거북이 모드에 따라 다릅니다. [`mode()`](#turtle.mode "turtle.mode")를 참조하세요.

  ```pycon
  >>> turtle.home()
  >>> turtle.left(67)
  >>> turtle.heading()
  67.0
  ```

**turtle.distance(*x*, *y=None*)**
  **매개변수:**
    - **x** – 숫자 또는 숫자 쌍/벡터 또는 거북이 인스턴스
    - **y** – *x*가 숫자면 숫자, 그렇지 않으면 `None`

  거북이에서 (x,y)까지의 거리를 거북이 걸음 단위로 반환합니다. *y*가 `None`이면, *x*는 좌표 쌍이나 [`Vec2D`](#turtle.Vec2D "turtle.Vec2D")(예를 들어 [`pos()`](#turtle.pos "turtle.pos")가 반환하는 것) 또는 다른 거북이여야 합니다.

  ```pycon
  >>> turtle.home()
  >>> turtle.distance(30,40)
  50.0
  >>> turtle.distance((30,40))
  50.0
  >>> joe = Turtle()
  >>> joe.forward(77)
  >>> turtle.distance(joe)
  77.0
  ```

#### 측정 설정

**turtle.degrees(*fullcircle=360.0*)**
  **매개변수:**
    **fullcircle** – 숫자

  각도 측정 단위를 도로 설정합니다. 완전한 원의 도 수는 *fullcircle*로 설정되며, 기본값은 360입니다.

  ```pycon
  >>> turtle.home()
  >>> turtle.left(90)
  >>> turtle.heading()
  90.0

  >>> # 각도 측정 단위를 그레이드(grad)로 변경합니다 (곤(gon),
  >>> # grade, 그라디안(gradian)이라고도 하며 직각의 1/100 에 해당합니다.)
  >>> turtle.degrees(400.0)
  >>> turtle.heading()
  100.0
  >>> turtle.degrees(360)
  >>> turtle.heading()
  90.0
  ```

**turtle.radians()**
  각도 측정 단위를 라디안으로 설정합니다. `degrees(2 * math.pi)`와 동등합니다.

  ```pycon
  >>> turtle.home()
  >>> turtle.left(90)
  >>> turtle.heading()
  90.0
  >>> turtle.radians()
  >>> turtle.heading()
  1.5707963267948966
  ```

#### 펜 제어

##### 그리기 상태

**turtle.pendown()**

**turtle.pd()**

**turtle.down()**
  펜을 내립니다. 거북이가 움직일 때 선을 그립니다.

**turtle.penup()**

**turtle.pu()**

**turtle.up()**
  펜을 듭니다. 거북이가 움직일 때 그리지 않습니다.

**turtle.pensize(*width=None*)**

**turtle.width(*width=None*)**
  **매개변수:**
    **width** – 양수 또는 `None`

  선 두께를 반환하거나 설정합니다. *width*가 주어지지 않으면, 현재 pensize를 반환합니다. resizemode가 “auto”로 설정되고 거북이 모양이 다각형이면, 그 다각형은 같은 선 두께로 그려집니다.

  ```pycon
  >>> turtle.pensize()
  1
  >>> turtle.pensize(10)   # 여기서부터 두께가 10인 선이 그려집니다
  ```

**turtle.pen(*pen=None*, *pendict*)**
  **매개변수:**
    - **pen** – 딕셔너리 또는 `None`
    - **pendict** – 아래 키를 가진 키워드 인자

  펜의 어트리뷰트를 반환하거나 설정합니다. 어트리뷰트는 다음 키와 값을 가진 딕셔너리로 반환됩니다:

  - “shown”: `True` 또는 `False`
  - “pendown”: `True` 또는 `False`
  - “pencolor”: 색상 문자열 또는 색상 튜플
  - “fillcolor”: 색상 문자열 또는 색상 튜플
  - “pensize”: 양수
  - “speed”: 0에서 10까지의 숫자
  - “resizemode”: “auto”, “user” 또는 “noresize”
  - “stretchfactor”: 양수의 쌍
  - “shearfactor”: 숫자
  - “outline”: 양수
  - “tilt”: 숫자

  이러한 딕셔너리를 *pen*으로 전달하여 이전 펜 상태를 복원할 수 있습니다. 어트리뷰트를 키워드 인자로 지정할 수도 있으며, 이를 사용하여 한 문장에서 여러 어트리뷰트를 설정할 수 있습니다.

  ```pycon
  >>> turtle.pen(fillcolor="black", pencolor="red", pensize=10)
  >>> turtle.pen()
  {'shown': True, 'pendown': True, 'pencolor': 'red', 'fillcolor': 'black',
   'pensize': 10, 'speed': 9, 'resizemode': 'noresize',
   'stretchfactor': (1.0, 1.0), 'shearfactor': 0.0, 'outline': 1,
   'tilt': 0.0}
  >>> penstate = turtle.pen()
  >>> turtle.color("yellow", "")
  >>> turtle.penup()
  >>> turtle.pen()["pencolor"]
  'yellow'
  >>> # restore the saved pen state, but with a green fill
  >>> turtle.pen(penstate, fillcolor="green")
  >>> turtle.pen()["pencolor"]
  'red'
  >>> turtle.pen()["fillcolor"]
  'green'
  ```

**turtle.isdown()**
  펜이 내려져 있으면 `True`를, 올라가 있으면 `False`를 반환합니다.

  ```pycon
  >>> turtle.penup()
  >>> turtle.isdown()
  False
  >>> turtle.pendown()
  >>> turtle.isdown()
  True
  ```

##### 색상 제어

**turtle.pencolor()**

**turtle.pencolor(*color*, */*)**

**turtle.pencolor(*r*, *g*, *b*, */*)**
  펜 색상(pencolor)을 반환하거나 설정합니다.

  네 가지 입력 형식이 허용됩니다:

  **`pencolor()`**
    현재 펜 색상을 색상 지정 문자열이나 튜플로 반환합니다 (예를 참조하세요). 다른 [`color()`](#turtle.color "turtle.color"), [`pencolor()`](#turtle.pencolor "turtle.pencolor"), [`fillcolor()`](#turtle.fillcolor "turtle.fillcolor") 또는 [`bgcolor()`](#turtle.bgcolor "turtle.bgcolor") 호출의 입력으로 사용할 수 있습니다.

  **`pencolor(colorstring)`**
    펜 색상을 *colorstring*으로 설정합니다. 이것은 `"red"`, `"yellow"` 또는 `"#33cc8c"`와 같은 Tk 색상 지정 문자열입니다.

  **`pencolor((r, g, b))`**
    펜 색상을 *r*, *g*, *b*의 튜플로 표현된 RGB 색상으로 설정합니다. *r*, *g*, *b*는 각각 0과 colormode 사이에 있어야 합니다. 여기서 colormode는 1.0이나 255입니다 ([`colormode()`](#turtle.colormode "turtle.colormode")를 참조하세요).

  **`pencolor(r, g, b)`**
    펜 색상을 *r*, *g*, *b*로 표현된 RGB 색상으로 설정합니다. *r*, *g*, *b*는 각각 0과 colormode 사이에 있어야 합니다.

  거북이 모양이 다각형이면, 그 다각형의 윤곽선이 새로 설정된 펜 색상으로 그려집니다.

  ```pycon
  >>> colormode()
  1.0
  >>> turtle.pencolor()
  'red'
  >>> turtle.pencolor("brown")
  >>> turtle.pencolor()
  'brown'
  >>> tup = (0.2, 0.8, 0.55)
  >>> turtle.pencolor(tup)
  >>> turtle.pencolor()
  (0.2, 0.8, 0.5490196078431373)
  >>> colormode(255)
  >>> turtle.pencolor()
  (51.0, 204.0, 140.0)
  >>> turtle.pencolor('#32c18f')
  >>> turtle.pencolor()
  (50.0, 193.0, 143.0)
  ```

**turtle.fillcolor()**

**turtle.fillcolor(*color*, */*)**

**turtle.fillcolor(*r*, *g*, *b*, */*)**
  채우기 색상(fillcolor)을 반환하거나 설정합니다.

  네 가지 입력 형식이 허용됩니다:

  **`fillcolor()`**
    현재 채우기 색상을 색상 지정 문자열로, 때에 따라 튜플 형식으로 반환합니다 (예를 참조하세요). 다른 [`color()`](#turtle.color "turtle.color"), [`pencolor()`](#turtle.pencolor "turtle.pencolor"), [`fillcolor()`](#turtle.fillcolor "turtle.fillcolor") 또는 [`bgcolor()`](#turtle.bgcolor "turtle.bgcolor") 호출의 입력으로 사용할 수 있습니다.

  **`fillcolor(colorstring)`**
    채우기 색상을 *colorstring*으로 설정합니다. 이것은 `"red"`, `"yellow"` 또는 `"#33cc8c"`와 같은 Tk 색상 지정 문자열입니다.

  **`fillcolor((r, g, b))`**
    채우기 색상을 *r*, *g*, *b*의 튜플로 표현된 RGB 색상으로 설정합니다. *r*, *g*, *b*는 각각 0과 colormode 사이에 있어야 합니다. 여기서 colormode는 1.0이나 255입니다 ([`colormode()`](#turtle.colormode "turtle.colormode")를 참조하세요).

  **`fillcolor(r, g, b)`**
    채우기 색상을 *r*, *g*, *b*로 표현된 RGB 색상으로 설정합니다. *r*, *g*, *b*는 각각 0과 colormode 사이에 있어야 합니다.

  거북이 모양이 다각형이면, 그 다각형의 내부가 새로 설정된 채우기 색상으로 그려집니다.

  ```pycon
  >>> turtle.fillcolor("violet")
  >>> turtle.fillcolor()
  'violet'
  >>> turtle.pencolor()
  (50.0, 193.0, 143.0)
  >>> turtle.fillcolor((50, 193, 143))  # 정수입니다, 실수가 아닙니다
  >>> turtle.fillcolor()
  (50.0, 193.0, 143.0)
  >>> turtle.fillcolor('#ffffff')
  >>> turtle.fillcolor()
  (255.0, 255.0, 255.0)
  ```

**turtle.color()**

**turtle.color(*color*, */*)**

**turtle.color(*r*, *g*, *b*, */*)**

**turtle.color(*pencolor*, *fillcolor*, */*)**
  펜 색상과 채우기 색상을 반환하거나 설정합니다.

  여러 입력 형식이 허용됩니다. 다음과 같이 0개에서 3개의 인자를 사용합니다:

  **`color()`**
    [`pencolor()`](#turtle.pencolor "turtle.pencolor")와 [`fillcolor()`](#turtle.fillcolor "turtle.fillcolor")에 의해 반환된 현재 펜 색상과 현재 채우기 색상을 한 쌍의 색 지정 문자열이나 튜플로 반환합니다.

  **`color(colorstring)`, `color((r,g,b))`, `color(r,g,b)`**
    [`pencolor()`](#turtle.pencolor "turtle.pencolor")와 같은 입력. 펜 색상과 채우기 색상을 모두 주어진 값으로 설정합니다.

  **`color(colorstring1, colorstring2)`, `color((r1,g1,b1), (r2,g2,b2))`**
    `pencolor(colorstring1)`과 `fillcolor(colorstring2)`와 동등하며 다른 입력 형식을 사용하는 경우도 유사합니다.

  거북이 모양이 다각형이면, 그 다각형의 윤곽선과 내부가 새로 설정된 색상으로 그려집니다.

  ```pycon
  >>> turtle.color("red", "green")
  >>> turtle.color()
  ('red', 'green')
  >>> color("#285078", "#a0c8f0")
  >>> color()
  ((40.0, 80.0, 120.0), (160.0, 200.0, 240.0))
  ```

참조: Screen 메서드 [`colormode()`](#turtle.colormode "turtle.colormode").

##### 채우기

**turtle.filling()**
  거북이가 채우는 중이면 `True`를, 그렇지 않으면 `False`를 반환합니다.

  ```pycon
  >>> turtle.begin_fill()
  >>> if turtle.filling():
  ...    turtle.pensize(5)
  ... else:
  ...    turtle.pensize(3)
  ```

**turtle.fill()**
  [`with`](../reference/compound_stmts.md#with) 블록에서 그린 도형을 채웁니다.

  ```pycon
  >>> turtle.color("black", "red")
  >>> with turtle.fill():
  ...     turtle.circle(80)
  ```

  [`fill()`](#turtle.fill "turtle.fill")은 [컨텍스트 관리자](../glossary.md#term-context-manager)이므로, 이를 사용하는 것은 블록 앞에서 [`begin_fill()`](#turtle.begin_fill "turtle.begin_fill")을 호출하고 블록 뒤에서 [`end_fill()`](#turtle.end_fill "turtle.end_fill")을 호출하는 것과 같습니다:

  ```pycon
  >>> turtle.color("black", "red")
  >>> turtle.begin_fill()
  >>> turtle.circle(80)
  >>> turtle.end_fill()
  ```

  버전 3.14에 추가.

**turtle.begin_fill()**
  채울 도형을 그리기 직전에 호출합니다. 도형은 다음번 [`end_fill()`](#turtle.end_fill "turtle.end_fill") 호출로 채워집니다.

**turtle.end_fill()**
  [`begin_fill()`](#turtle.begin_fill "turtle.begin_fill")을 마지막으로 호출한 후 그린 모양을 채웁니다.

  도형이 자신과 교차하거나 여러 도형이 겹치는 경우, 겹치는 부분이 채워지는지는 운영 체제, 겹침의 유형 및 겹침의 수에 따라 다릅니다. 예를 들어, 위의 거북이 별은 모두 노란색이거나 일부 흰색 영역이 있을 수 있습니다.

  ```pycon
  >>> turtle.color("black", "red")
  >>> turtle.begin_fill()
  >>> turtle.circle(80)
  >>> turtle.end_fill()
  ```

##### 더 많은 그리기 제어

**turtle.reset()**
  거북이의 그림을 삭제하고 거북이를 다시 중앙에 놓습니다. 거북이의 설정은 기본값으로 복원됩니다.

  ```pycon
  >>> turtle.goto(0,-22)
  >>> turtle.left(100)
  >>> turtle.position()
  (0.00,-22.00)
  >>> turtle.heading()
  100.0
  >>> turtle.reset()
  >>> turtle.position()
  (0.00,0.00)
  >>> turtle.heading()
  0.0
  ```

**turtle.clear()**
  화면에서 거북이의 그림을 삭제합니다. 거북이의 상태와 위치, 그리고 다른 거북이의 그림은 영향을 받지 않습니다.

**turtle.write(*arg*, *move=False*, *align='left'*, *font=('Arial', 8, 'normal')*)**
  **매개변수:**
    - **arg** – 객체
    - **move** – 불리언
    - **align** – 문자열
    - **font** – 문자열, 정수, 문자열의 튜플

  현재 거북이 위치에 텍스트를 씁니다. 텍스트는 *arg*의 문자열 표현입니다. *align*은 문자열 “left”, “center”, “right” 중 하나이며, 거북이 위치를 기준으로 텍스트를 배치하는 방법을 나타냅니다. *font*는 글꼴 이름, 글꼴 크기, 글꼴 유형의 3-튜플입니다. *move*가 `True`이면, 펜이 텍스트의 오른쪽 아래 모서리로 이동합니다.

  ```pycon
  >>> turtle.write("Home = ", True, align="center")
  >>> turtle.write((0,0), True)
  ```

#### 거북이 상태

##### 가시성

**turtle.hideturtle()**

**turtle.ht()**
  거북이를 보이지 않게 만듭니다. 펜이 내려져 있으면, 움직일 때 여전히 그립니다.

**turtle.showturtle()**

**turtle.st()**
  거북이가 보이게 합니다.

**turtle.isvisible()**
  거북이가 보이면 `True`를, 숨겨져 있으면 `False`를 반환합니다.

  ```pycon
  >>> turtle.hideturtle()
  >>> turtle.isvisible()
  False
  >>> turtle.showturtle()
  >>> turtle.isvisible()
  True
  ```

##### 외관

**turtle.shape(*name=None*)**
  **매개변수:**
    **name** – 문자열 또는 `None`

  거북이 모양을 지정된 이름의 모양으로 설정합니다. *name*이 주어지지 않으면, 현재 모양의 이름을 반환합니다. 모양은 [`TurtleScreen`](#turtle.TurtleScreen "turtle.TurtleScreen")의 모양 리스트에 있어야 합니다. 처음에는 다음과 같은 모양이 있습니다: “arrow”, “turtle”, “circle”, “square”, “triangle”, “classic”. 모양을 추가하려면, [`Screen`](#turtle.Screen "turtle.Screen") 메서드 [`register_shape()`](#turtle.register_shape "turtle.register_shape")를 참조하세요.

  ```pycon
  >>> turtle.shape()
  'classic'
  >>> turtle.shape("turtle")
  >>> turtle.shape()
  'turtle'
  ```

**turtle.resizemode(*rmode=None*)**
  **매개변수:**
    **rmode** – 문자열 또는 `None`

  resizemode를 “auto”, “user” 또는 “noresize”로 설정합니다. *rmode*가 주어지지 않으면, 현재 resizemode를 반환합니다. 각 resizemode에는 다음과 같은 효과가 있습니다:

  - “auto”: [`pensize()`](#turtle.pensize "turtle.pensize")의 값에 따라 거북이의 크기를 조정합니다.
  - “user”: [`shapesize()`](#turtle.shapesize "turtle.shapesize")로 설정하는 확대 계수와 윤곽선 너비에 따라 거북이의 크기를 조정합니다.
  - “noresize”: 거북이의 크기를 조정하지 않습니다.

  [`shapesize()`](#turtle.shapesize "turtle.shapesize")에 인자를 사용하면 `resizemode("user")` 를 호출합니다.

  ```pycon
  >>> turtle.resizemode()
  'noresize'
  >>> turtle.resizemode("auto")
  >>> turtle.resizemode()
  'auto'
  ```

**turtle.shapesize(*stretch_wid=None*, *stretch_len=None*, *outline=None*)**

**turtle.turtlesize(*stretch_wid=None*, *stretch_len=None*, *outline=None*)**
  **매개변수:**
    - **stretch_wid** – 양수 또는 `None`
    - **stretch_len** – 양수 또는 `None`
    - **outline** – 양수 또는 `None`

  거북이의 확대 계수와 윤곽선 너비를 반환하거나 설정합니다. 인자가 주어지지 않으면, 현재 값을 반환합니다. 그렇지 않으면 resizemode를 “user”로 설정하여, 거북이가 확대 계수에 따라 늘어난 모양으로 표시되도록 합니다:

  - *stretch_wid*: 거북이의 방향에 수직인 확대 계수
  - *stretch_len*: 거북이의 방향으로의 확대 계수
  - *outline*: 모양의 윤곽선 너비

  예를 들어, `shapesize(2, 1)`은 길이를 바꾸지 않고 거북이의 너비를 두 배로 만듭니다. *stretch_wid*만 주어지면, *stretch_len*도 같은 값으로 설정됩니다.

  ```pycon
  >>> turtle.shapesize()
  (1.0, 1.0, 1)
  >>> turtle.resizemode("user")
  >>> turtle.shapesize(5, 5, 12)
  >>> turtle.shapesize()
  (5, 5, 12)
  >>> turtle.shapesize(outline=8)
  >>> turtle.shapesize()
  (5, 5, 8)
  ```

**turtle.shearfactor(*shear=None*)**
  **매개변수:**
    **shear** – 숫자나 `None`

  현재 전단 계수(shear factor)를 반환하거나 설정합니다. 전단은 이탤릭체 글자의 기울임처럼 거북이 모양을 비스듬하게 만듭니다. 전단 계수는 얼마나 비스듬한지를 나타냅니다. 0은 전혀 비스듬하지 않은 것이고, 숫자가 클수록 더 많이 비스듬해집니다. 음수는 반대 방향으로 비스듬하게 만듭니다. *shear*가 주어지지 않으면, 현재 전단 계수를 반환합니다. 그렇지 않으면 그에 따라 거북이 모양을 비스듬하게 만들고 resizemode를 “user”로 설정합니다. 거북이의 방향은 바뀌지 않습니다. 정확히 말하면, 전단 계수는 전단 각도의 탄젠트입니다.

  ```pycon
  >>> turtle.shape("circle")
  >>> turtle.shapesize(5,2)
  >>> turtle.shearfactor(0.5)
  >>> turtle.shearfactor()
  0.5
  ```

**turtle.tilt(*angle*)**
  **매개변수:**
    **angle** – 숫자

  거북이 모양을 현재 기울기 각도에서 *angle*만큼 회전합니다. 거북이의 방향은 바뀌지 않으므로, 거북이는 계속 같은 방향으로 움직입니다. [`tiltangle()`](#turtle.tiltangle "turtle.tiltangle")을 참조하세요.

  ```pycon
  >>> turtle.reset()
  >>> turtle.shape("circle")
  >>> turtle.shapesize(5,2)
  >>> turtle.tilt(30)
  >>> turtle.fd(50)
  >>> turtle.tilt(30)
  >>> turtle.fd(50)
  ```

**turtle.tiltangle(*angle=None*)**
  **매개변수:**
    **angle** – 숫자나 `None`

  현재 기울기 각도를 반환하거나 설정합니다. 기울기 각도는 거북이 모양이 가리키는 방향과 거북이가 움직이는 방향 사이의 각도입니다. 보통 모양은 움직이는 방향을 가리키므로, 기울기 각도는 0입니다. *angle*이 주어지면, 이전 기울기 각도와 관계없이 거북이 모양을 해당 기울기 각도로 회전하고, resizemode를 “user”로 설정합니다. 거북이의 방향은 바뀌지 않습니다. *angle*이 주어지지 않으면, 현재 기울기 각도를 반환합니다.

  ```pycon
  >>> turtle.reset()
  >>> turtle.shape("circle")
  >>> turtle.shapesize(5,2)
  >>> turtle.tilt(45)
  >>> turtle.tiltangle()
  45.0
  ```

**turtle.shapetransform(*t11=None*, *t12=None*, *t21=None*, *t22=None*)**
  **매개변수:**
    - **t11** – 숫자나 `None`
    - **t12** – 숫자나 `None`
    - **t21** – 숫자나 `None`
    - **t22** – 숫자나 `None`

  거북이 모양의 변환 행렬을 반환하거나 설정합니다. 이 행렬은 거북이 모양의 확대 계수, 전단 계수 및 기울기 각도를 네 개의 숫자로 결합합니다. *t11*과 *t12*는 첫 번째 행을, *t21*과 *t22*는 두 번째 행을 구성합니다. 아무것도 주어지지 않으면, 현재 행렬을 네 개 숫자의 튜플로 반환합니다. 그렇지 않으면 주어진 요소를 설정하고 그에 따라 확대 계수, 전단 계수 및 기울기 각도를 갱신합니다. `t11 * t22 - t12 * t21`은 0이 아니어야 하며, 그렇지 않으면 에러가 발생합니다.

  ```pycon
  >>> turtle = Turtle()
  >>> turtle.shape("square")
  >>> turtle.shapesize(4,2)
  >>> turtle.shearfactor(-0.5)
  >>> turtle.shapetransform()
  (4.0, -1.0, -0.0, 2.0)
  ```

**turtle.get_shapepoly()**
  현재 거북이 모양의 윤곽선을 형성하는 점들을 `(x, y)` 좌표 쌍의 튜플로 반환합니다. 이 점들은 새 모양이나 [복합 모양](#compound-shapes)의 일부를 정의하는 데 사용할 수 있습니다.

  ```pycon
  >>> turtle.shape("square")
  >>> turtle.shapetransform(4, -1, 0, 2)
  >>> turtle.get_shapepoly()
  ((50, -20), (30, 20), (-50, 20), (-30, -20))
  ```

#### 이벤트 사용하기

**turtle.onclick(*fun*, *btn=1*, *add=None*)**
  **매개변수:**
    - **fun** – 두 개의 인자를 갖는 함수 또는 `None`
    - **btn** – 정수
    - **add** – 불리언 또는 `None`

  이 거북이의 마우스 클릭 이벤트에 *fun*을 연결합니다. *fun*은 캔버스에서 클릭한 점의 좌표로 호출됩니다. *fun*이 `None`이면, 기존 연결이 제거됩니다. *btn*은 마우스 버튼의 번호이며 기본값은 마우스 왼쪽 버튼인 1입니다. *add*가 `True`이면 새 연결이 추가되고, 그렇지 않으면 이전 연결을 대체합니다. 다음은 익명 거북이, 즉 절차적 방법의 예입니다:

  ```pycon
  >>> def turn(x, y):
  ...     left(180)
  ...
  >>> onclick(turn)  # 이제 거북이를 클릭하면 회전합니다.
  >>> onclick(None)  # 이벤트 연결을 제거합니다
  ```

**turtle.onrelease(*fun*, *btn=1*, *add=None*)**
  **매개변수:**
    - **fun** – 두 개의 인자를 갖는 함수 또는 `None`
    - **btn** – 정수
    - **add** – 불리언 또는 `None`

  이 거북이의 마우스 버튼 떼기 이벤트에 *fun*을 연결합니다. *fun*은 캔버스에서 마우스 버튼을 뗀 점의 좌표로 호출됩니다. *fun*이 `None`이면, 기존 연결이 제거됩니다. *btn*은 마우스 버튼의 번호이며 기본값은 마우스 왼쪽 버튼인 1입니다. *add*가 `True`이면 새 연결이 추가되고, 그렇지 않으면 이전 연결을 대체합니다.

  ```pycon
  >>> class MyTurtle(Turtle):
  ...     def glow(self,x,y):
  ...         self.fillcolor("red")
  ...
  ...     def unglow(self,x,y):
  ...         self.fillcolor("")
  ...
  >>> turtle = MyTurtle()
  >>> turtle.onclick(turtle.glow)     # clicking on turtle turns fillcolor red,
  >>> turtle.onrelease(turtle.unglow) # releasing turns it to transparent.
  ```

**turtle.ondrag(*fun*, *btn=1*, *add=None*)**
  **매개변수:**
    - **fun** – 두 개의 인자를 갖는 함수 또는 `None`
    - **btn** – 정수
    - **add** – 불리언 또는 `None`

  이 거북이의 마우스 이동 이벤트에 *fun*을 연결합니다. *fun*은 캔버스에서 마우스 포인터의 좌표로 호출됩니다. *fun*이 `None`이면, 기존 연결이 제거됩니다. *btn*은 마우스 버튼의 번호이며 기본값은 마우스 왼쪽 버튼인 1입니다. *add*가 `True`이면 새 연결이 추가되고, 그렇지 않으면 이전 연결을 대체합니다. 거북이의 모든 마우스 이동 이벤트 시퀀스 앞에는 그 거북이의 마우스 클릭 이벤트가 옵니다.

  ```pycon
  >>> turtle.ondrag(turtle.goto)
  ```

  그러면 거북이를 클릭하고 드래그할 때 거북이가 화면에서 이동하며, 펜이 내려져 있으면 손으로 그리게 됩니다.

#### 특수 Turtle 메서드

**turtle.poly()**
  [`with`](../reference/compound_stmts.md#with) 블록에서 그린 다각형의 꼭짓점을 기록합니다. 첫 번째 꼭짓점과 마지막 꼭짓점이 연결됩니다.

  ```pycon
  >>> with turtle.poly():
  ...     turtle.forward(100)
  ...     turtle.right(60)
  ...     turtle.forward(100)
  ```

  [`poly()`](#turtle.poly "turtle.poly")는 [컨텍스트 관리자](../glossary.md#term-context-manager)이므로, 이를 사용하는 것은 블록 앞에서 [`begin_poly()`](#turtle.begin_poly "turtle.begin_poly")를 호출하고 블록 뒤에서 [`end_poly()`](#turtle.end_poly "turtle.end_poly")를 호출하는 것과 같습니다:

  ```pycon
  >>> turtle.begin_poly()
  >>> turtle.forward(100)
  >>> turtle.right(60)
  >>> turtle.forward(100)
  >>> turtle.end_poly()
  ```

  버전 3.14에 추가.

**turtle.begin_poly()**
  다각형의 꼭짓점 기록을 시작합니다. 현재 거북이 위치가 다각형의 첫 번째 꼭짓점입니다.

**turtle.end_poly()**
  다각형의 꼭짓점 기록을 중지합니다. 현재 거북이 위치가 다각형의 마지막 꼭짓점입니다. 이는 첫 번째 꼭짓점과 연결됩니다.

**turtle.get_poly()**
  마지막으로 기록된 다각형을 반환합니다.

  ```pycon
  >>> turtle.home()
  >>> turtle.begin_poly()
  >>> turtle.fd(100)
  >>> turtle.left(20)
  >>> turtle.fd(30)
  >>> turtle.left(60)
  >>> turtle.fd(50)
  >>> turtle.end_poly()
  >>> p = turtle.get_poly()
  >>> register_shape("myFavouriteShape", p)
  ```

**turtle.clone()**
  거북이의 복제본을 만들어 반환합니다. 복제본은 같은 위치, 방향 및 거북이 속성을 가집니다.

  ```pycon
  >>> leonel = Turtle()
  >>> marco = leonel.clone()
  ```

**turtle.getturtle()**

**turtle.getpen()**
  Turtle 객체 자체를 반환합니다.

  [`forward()`](#turtle.forward "turtle.forward")와 [`left()`](#turtle.left "turtle.left") 같은 함수가 사용하는 거북이를 얻으려면 `getturtle()`을 호출하세요:

  ```pycon
  >>> pet = getturtle()
  >>> pet.fd(50)
  >>> pet
  <turtle.Turtle object at 0x...>
  ```

**turtle.getscreen()**
  거북이가 그리는 [`TurtleScreen`](#turtle.TurtleScreen "turtle.TurtleScreen") 객체를 반환합니다. 그런 다음 해당 객체에 대해 TurtleScreen 메서드를 호출할 수 있습니다.

  ```pycon
  >>> ts = turtle.getscreen()
  >>> ts
  <turtle._Screen object at 0x...>
  >>> ts.bgcolor("pink")
  ```

**turtle.setundobuffer(*size*)**
  **매개변수:**
    **size** – 정수나 `None`

  실행 취소 버퍼를 설정하거나 비활성화합니다. *size*가 정수이면, 지정된 크기의 빈 실행 취소 버퍼가 설치됩니다. *size*는 [`undo()`](#turtle.undo "turtle.undo")로 실행 취소할 수 있는 거북이 동작의 최대 수입니다. *size*가 `None`이면, 실행 취소 버퍼가 비활성화됩니다.

  ```pycon
  >>> turtle.setundobuffer(42)
  ```

**turtle.undobufferentries()**
  실행 취소 버퍼에 있는 항목의 수를 반환합니다.

  ```pycon
  >>> while turtle.undobufferentries():
  ...     turtle.undo()
  ```

### 화면 메서드와 함수

이 섹션의 대부분의 예제는 `screen`이라는 TurtleScreen 인스턴스를 참조합니다.

#### 창 제어

**turtle.bgcolor()**

**turtle.bgcolor(*color*, */*)**

**turtle.bgcolor(*r*, *g*, *b*, */*)**
  TurtleScreen의 배경색을 반환하거나 설정합니다.

  네 가지 입력 형식이 허용됩니다:

  **`bgcolor()`**
    현재 배경색을 색상 지정 문자열이나 튜플로 반환합니다 (예를 참조하세요). 다른 [`color()`](#turtle.color "turtle.color"), [`pencolor()`](#turtle.pencolor "turtle.pencolor"), [`fillcolor()`](#turtle.fillcolor "turtle.fillcolor") 또는 [`bgcolor()`](#turtle.bgcolor "turtle.bgcolor") 호출의 입력으로 사용할 수 있습니다.

  **`bgcolor(colorstring)`**
    배경색을 *colorstring*으로 설정합니다. 이것은 `"red"`, `"yellow"` 또는 `"#33cc8c"`와 같은 Tk 색상 지정 문자열입니다.

  **`bgcolor((r, g, b))`**
    배경색을 *r*, *g*, *b*의 튜플로 표현된 RGB 색상으로 설정합니다. *r*, *g*, *b*는 각각 0과 colormode 사이에 있어야 합니다. 여기서 colormode는 1.0이나 255입니다 ([`colormode()`](#turtle.colormode "turtle.colormode")를 참조하세요).

  **`bgcolor(r, g, b)`**
    배경색을 *r*, *g*, *b*로 표현된 RGB 색상으로 설정합니다. *r*, *g*, *b*는 각각 0과 colormode 사이에 있어야 합니다.

  ```pycon
  >>> screen.bgcolor("orange")
  >>> screen.bgcolor()
  'orange'
  >>> screen.bgcolor("#800080")
  >>> screen.bgcolor()
  (128.0, 0.0, 128.0)
  ```

**turtle.bgpic(*picname=None*)**
  **매개변수:**
    **picname** – 문자열 또는 `None`

  배경 이미지를 설정하거나 현재 이미지의 이름을 반환합니다. *picname*이 이미지 파일(PNG, GIF, PGM, PPM)의 이름이면, 해당 이미지를 배경으로 설정합니다. *picname*이 `"nopic"`이면, 배경 이미지가 있을 때 이를 삭제합니다. *picname*이 `None`이면, 현재 배경 이미지의 파일명을 반환합니다.

  ```python
  >>> screen.bgpic()
  'nopic'
  >>> screen.bgpic("landscape.gif")
  >>> screen.bgpic()
  'landscape.gif'
  ```

**turtle.clear()**
  참고

  이 TurtleScreen 메서드는 `clearscreen`이라는 이름으로만 전역 함수로 사용할 수 있습니다. 전역 함수 `clear`는 Turtle 메서드 `clear`에서 파생된 다른 것입니다.

**turtle.clearscreen()**
  TurtleScreen에서 모든 그림과 모든 거북이를 삭제합니다. 이제 비어있는 TurtleScreen을 초기 상태로 재설정합니다: 흰색 배경, 배경 이미지 없음, 이벤트 연결과 추적 없음.

**turtle.reset()**
  참고

  이 TurtleScreen 메서드는 `resetscreen`이라는 이름으로만 전역 함수로 사용할 수 있습니다. 전역 함수 `reset`은 Turtle 메서드 `reset`에서 파생된 또 다른 함수입니다.

**turtle.resetscreen()**
  화면에 있는 모든 거북이를 초기 상태로 재설정합니다.

**turtle.screensize(*canvwidth=None*, *canvheight=None*, *bg=None*)**
  **매개변수:**
    - **canvwidth** – 양의 정수 또는 `None`
    - **canvheight** – 양의 정수 또는 `None`
    - **bg** – 색상 문자열 또는 `None`

  거북이가 그림을 그리고 있는 캔버스의 크기를 조정합니다. *canvwidth*와 *canvheight*는 픽셀 단위의 새 캔버스 너비와 높이이고, *bg*는 새 배경색입니다. 인자가 주어지지 않으면, 현재 캔버스 너비와 높이를 반환합니다.

  그리기 창은 변경되지 않습니다. 캔버스의 숨겨진 부분을 보려면, 스크롤 막대를 사용하세요. 이렇게 하면 이전에 캔버스 밖에 있던 그림의 부분을 볼 수 있게 할 수 있습니다. 예를 들어 캔버스를 벗어난 거북이를 찾을 때 사용합니다.

  ```pycon
  >>> screen.screensize()
  (400, 300)
  >>> screen.screensize(2000,1500)
  >>> screen.screensize()
  (2000, 1500)
  ```

**turtle.setworldcoordinates(*llx*, *lly*, *urx*, *ury*)**
  **매개변수:**
    - **llx** – 숫자
    - **lly** – 숫자
    - **urx** – 숫자
    - **ury** – 숫자

  사용자 정의 좌표계를 설정합니다. *llx*와 *lly*는 캔버스 왼쪽 아래 모서리의 x와 y 좌표입니다. *urx*와 *ury*는 오른쪽 위 모서리의 x와 y 좌표입니다. 필요하면 “world” 모드로 전환하며, 이때 재설정이 수행됩니다. “world” 모드가 이미 활성화되어 있으면, 모든 그림이 새 좌표에 따라 다시 그려집니다. 사용자 정의 좌표계에서는 각도가 왜곡되어 보일 수 있습니다. [`mode()`](#turtle.mode "turtle.mode")를 참조하세요.

  ```pycon
  >>> screen.reset()
  >>> screen.setworldcoordinates(-50,-7.5,50,7.5)
  >>> for _ in range(72):
  ...     left(10)
  ...
  >>> for _ in range(8):
  ...     left(45); fd(2)   # 정 팔각형
  ```

#### 애니메이션 제어

**turtle.no_animation()**
  거북이 애니메이션을 일시적으로 끕니다. [`with`](../reference/compound_stmts.md#with) 블록 안의 코드는 애니메이션 되지 않습니다. 블록을 빠져나가면 그림이 나타납니다. 이는 가장 빠른 속도 설정조차 너무 느린 복잡한 도형을 그리는 데 유용합니다.

  ```pycon
  >>> with screen.no_animation():
  ...     for dist in range(2, 400, 2):
  ...         fd(dist)
  ...         rt(90)
  ```

  버전 3.14에 추가.

**turtle.delay(*delay=None*)**
  **매개변수:**
    **delay** – 음이 아닌 정수 또는 `None`

  그리기 지연을 밀리초 단위로 반환하거나 설정합니다. 이는 대략 두 연속 캔버스 갱신 간의 시간 간격입니다. 그리기 지연이 길수록 애니메이션이 느려집니다.

  ```pycon
  >>> screen.delay()
  10
  >>> screen.delay(5)
  >>> screen.delay()
  5
  ```

**turtle.tracer(*n=None*, *delay=None*)**
  **매개변수:**
    - **n** – 음이 아닌 정수 또는 `None`
    - **delay** – 음이 아닌 정수 또는 `None`

  거북이 애니메이션을 켜거나 끄고 그리기 지연을 설정합니다. *n*이 주어지면, n 번째 정기 화면 갱신마다 한 번씩만 갱신이 수행되며, 복잡한 그래픽의 그리기 속도를 높이는 데 사용할 수 있습니다. *n*이 0이면, 애니메이션이 꺼지고 [`update()`](#turtle.update "turtle.update")를 호출할 때만 화면이 갱신됩니다. *delay*가 주어지면, 그리기 지연을 설정합니다. [`delay()`](#turtle.delay "turtle.delay")를 참조하세요. 인자 없이 호출되면, *n*의 현재 값을 반환합니다.

  ```pycon
  >>> screen.tracer(8, 25)
  >>> dist = 2
  >>> for i in range(200):
  ...     fd(dist)
  ...     rt(90)
  ...     dist += 2
  ```

**turtle.update()**
  TurtleScreen 갱신을 수행합니다. [`tracer()`](#turtle.tracer "turtle.tracer")가 꺼져있을 때 사용합니다.

RawTurtle/Turtle 메서드 [`speed()`](#turtle.speed "turtle.speed")도 참조하십시오.

#### 화면 이벤트 사용하기

**turtle.listen(*xdummy=None*, *ydummy=None*)**
  **매개변수:**
    - **xdummy** – 무시됨
    - **ydummy** – 무시됨

  키 이벤트를 받을 수 있도록 [`TurtleScreen`](#turtle.TurtleScreen "turtle.TurtleScreen")에 포커스를 설정합니다. 두 개의 더미 인자는 [`listen()`](#turtle.listen "turtle.listen")을 [`onclick()`](#turtle.onclick "turtle.onclick")에 전달할 수 있도록 하기 위한 것일 뿐입니다.

**turtle.onkey(*fun*, *key*)**

**turtle.onkeyrelease(*fun*, *key*)**
  **매개변수:**
    - **fun** – 인자가 없는 함수나 `None`
    - **key** – 문자열

  *key*의 키 떼기 이벤트에 *fun*을 연결합니다. *key*는 “a”와 같은 키이거나, “space”와 같은 키 심볼입니다. *fun*이 `None`이면, 이벤트 연결이 제거됩니다. 키 이벤트를 받을 수 있으려면, [`TurtleScreen`](#turtle.TurtleScreen "turtle.TurtleScreen")에 포커스가 있어야 합니다. [`listen()`](#turtle.listen "turtle.listen")을 참조하세요.

  ```pycon
  >>> def f():
  ...     fd(50)
  ...     lt(60)
  ...
  >>> screen.onkey(f, "Up")
  >>> screen.listen()
  ```

  그러면 위쪽 화살표 키를 반복해서 눌러 거북이를 움직이며 육각형을 그릴 수 있습니다.

**turtle.onkeypress(*fun*, *key=None*)**
  **매개변수:**
    - **fun** – 인자가 없는 함수나 `None`
    - **key** – 문자열 또는 `None`

  *key*의 키 누르기 이벤트에 *fun*을 연결합니다. *key*는 “a”와 같은 키이거나, “space”와 같은 키 심볼입니다. *key*가 주어지지 않으면, *fun*은 모든 키의 키 누르기 이벤트에 연결됩니다. *fun*이 `None`이면, 이벤트 연결이 제거됩니다. 키 이벤트를 받을 수 있으려면, [`TurtleScreen`](#turtle.TurtleScreen "turtle.TurtleScreen")에 포커스가 있어야 합니다. [`listen()`](#turtle.listen "turtle.listen")을 참조하세요.

  ```pycon
  >>> def f():
  ...     fd(50)
  ...     lt(60)
  ...
  >>> screen.onkeypress(f, "Up")
  >>> screen.listen()
  ```

  그러면 위쪽 화살표 키를 누르거나 누르고 있으면 거북이를 움직이며 육각형을 그릴 수 있습니다.

**turtle.onclick(*fun*, *btn=1*, *add=None*)**

**turtle.onscreenclick(*fun*, *btn=1*, *add=None*)**
  **매개변수:**
    - **fun** – 두 개의 인자를 갖는 함수 또는 `None`
    - **btn** – 정수
    - **add** – 불리언 또는 `None`

  이 화면의 마우스 클릭 이벤트에 *fun*을 연결합니다. *fun*은 캔버스에서 클릭한 점의 좌표로 호출됩니다. *fun*이 `None`이면, 기존 연결이 제거됩니다. *btn*은 마우스 버튼의 번호이며 기본값은 마우스 왼쪽 버튼인 1입니다. *add*가 `True`이면 새 연결이 추가되고, 그렇지 않으면 이전 연결을 대체합니다.

  이름이 `screen`인 TurtleScreen 인스턴스와 이름이 `turtle`인 거북이 인스턴스의 예:

  ```pycon
  >>> screen.onclick(turtle.goto) # 이후 TurtleScreen을 클릭하면 거북이가 클릭한 지점으로
  >>>                             # 이동합니다.
  >>> screen.onclick(None)        # 이벤트 연결을 다시 제거합니다
  ```

  참고

  이 TurtleScreen 메서드는 `onscreenclick`이라는 이름으로만 전역 함수로 사용할 수 있습니다. 전역 함수 `onclick`은 Turtle 메서드 `onclick`에서 파생된 또 다른 함수입니다.

**turtle.ontimer(*fun*, *t=0*)**
  **매개변수:**
    - **fun** – 인자가 없는 함수
    - **t** – 음이 아닌 숫자

  *t* 밀리초 후에 *fun*을 호출하는 타이머를 설치합니다.

  ```pycon
  >>> running = True
  >>> def f():
  ...     if running:
  ...         fd(50)
  ...         lt(60)
  ...         screen.ontimer(f, 250)
  >>> f()  # makes the turtle march around
  >>> running = False
  ```

**turtle.mainloop()**

**turtle.done()**
  Tkinter의 [`mainloop()`](tkinter.md#tkinter.Misc.mainloop "tkinter.Misc.mainloop") 메서드를 호출하여 이벤트 루프를 시작합니다. 거북이 그래픽 프로그램에서 마지막 문장이어야 합니다. 스크립트가 IDLE 내에서 -n 모드로 실행되면 사용해서는 *안 됩니다* ([서브 프로세스 없이 실행하기](idle.md#idle-no-subprocess)를 참조하세요).

#### 입력 메서드

**turtle.textinput(*title*, *prompt*)**
  **매개변수:**
    - **title** – 문자열
    - **prompt** – 문자열

  문자열을 입력하기 위한 대화 상자 창을 띄웁니다. *title*은 대화 상자 창의 제목이고 *prompt*는 입력할 정보를 설명하는 텍스트입니다. 입력된 문자열을 반환합니다. 대화 상자가 취소되면, `None`을 반환합니다.

  ```python
  >>> screen.textinput("NIM", "Name of first player:")
  ```

**turtle.numinput(*title*, *prompt*, *default=None*, *minval=None*, *maxval=None*)**
  **매개변수:**
    - **title** – 문자열
    - **prompt** – 문자열
    - **default** – 숫자나 `None`
    - **minval** – 숫자나 `None`
    - **maxval** – 숫자나 `None`

  숫자를 입력하기 위한 대화 상자 창을 띄웁니다. *title*은 대화 상자 창의 제목이고 *prompt*는 입력할 숫자 정보를 설명하는 텍스트입니다. *default*는 기본값이고, *minval*과 *maxval*은 입력의 최솟값과 최댓값입니다. 이 값들이 주어지고 입력된 숫자가 *minval*과 *maxval* 사이에 있지 않으면, 힌트가 표시되고 대화 상자는 수정을 위해 열린 상태로 유지됩니다. 입력된 숫자를 반환합니다. 대화 상자가 취소되면, `None`을 반환합니다.

  ```python
  >>> screen.numinput("Poker", "Your stakes:", 1000, minval=10, maxval=10000)
  ```

#### 설정과 특수 메서드

**turtle.mode(*mode=None*)**
  **매개변수:**
    **mode** – 문자열 또는 `None`

  거북이 모드를 설정하고 재설정을 수행합니다. *mode*는 문자열 “standard”, “logo”, “world” 중 하나입니다. *mode*가 주어지지 않으면, 현재 모드를 반환합니다.

  “standard” 모드는 예전 `turtle` 모듈과 호환됩니다. “logo” 모드는 대부분의 로고(Logo) 거북이 그래픽과 호환됩니다. “world” 모드는 사용자 정의 세계 좌표를 사용합니다. [`setworldcoordinates()`](#turtle.setworldcoordinates "turtle.setworldcoordinates")를 참조하세요. 이 모드에서는, x와 y 단위의 길이가 같지 않으면 각도가 왜곡되어 보입니다.

  | 모드 | 초기 거북이 방향 | 양의 각도 |
  | --- | --- | --- |
  | “standard” | 오른쪽 (동) | 시계 반대 방향 |
  | “logo” | 위쪽 (북) | 시계 방향 |

  ```pycon
  >>> mode("logo")  # resets turtle heading to north
  >>> mode()
  'logo'
  ```

**turtle.colormode(*cmode=None*)**
  **매개변수:**
    **cmode** – 숫자나 `None`

  colormode를 반환하거나 1.0 또는 255로 설정합니다. 설정한 후에는, 색상 3-튜플의 *r*, *g*, *b* 값이 0과 *cmode* 사이에 있어야 합니다.

  ```pycon
  >>> screen.colormode(1)
  >>> turtle.pencolor(240, 160, 80)
  Traceback (most recent call last):
       ...
  turtle.TurtleGraphicsError: bad color sequence: (240, 160, 80)
  >>> screen.colormode()
  1.0
  >>> screen.colormode(255)
  >>> screen.colormode()
  255
  >>> turtle.pencolor(240,160,80)
  ```

**turtle.getcanvas()**
  이 TurtleScreen의 캔버스를 반환합니다. Tkinter Canvas로 작업하는 법을 알고 있는 내부자에게 유용합니다.

  ```pycon
  >>> cv = screen.getcanvas()
  >>> cv
  <turtle.ScrolledCanvas object ...>
  ```

**turtle.getshapes()**
  현재 사용 가능한 모든 거북이 모양의 이름 리스트를 반환합니다.

  ```pycon
  >>> screen.getshapes()
  ['arrow', 'blank', 'circle', ..., 'turtle']
  ```

**turtle.register_shape(*name*, *shape=None*)**

**turtle.addshape(*name*, *shape=None*)**
  **매개변수:**
    - **name** – 문자열
    - **shape** – 문자열, 숫자 쌍의 튜플, [`Shape`](#turtle.Shape "turtle.Shape") 객체 또는 `None`

  TurtleScreen의 모양 리스트에 거북이 모양을 추가합니다. 네 가지 다른 방법으로 호출할 수 있습니다:

  1. *name*이 이미지 파일(PNG, GIF, PGM, PPM)의 이름이고 *shape*가 `None`인 경우: 해당하는 이미지 모양을 설치합니다.

     ```python
     >>> screen.register_shape("turtle.gif")
     ```
  2. *name*이 임의의 문자열이고 *shape*가 이미지 파일(PNG, GIF, PGM, PPM)의 이름인 경우: 해당하는 이미지 모양을 설치합니다.

     ```python
     >>> screen.register_shape("turtle", "turtle.gif")
     ```
  3. *name*은 임의의 문자열이고 *shape*은 좌표 쌍의 튜플입니다: 해당 다각형 모양을 설치합니다.

     ```pycon
     >>> screen.register_shape("triangle", ((5,-3), (0,5), (-5,-3)))
     ```
  4. *name*은 임의의 문자열이고 *shape*은 (복합) [`Shape`](#turtle.Shape "turtle.Shape") 객체입니다: 해당 복합 모양을 설치합니다.

  이미지 모양은 거북이를 돌릴 때 회전하지 않으므로, 거북이의 방향을 표시하지 않습니다. 등록된 모양을 사용하려면, 그 이름으로 [`shape()`](#turtle.shape "turtle.shape")를 호출하세요.

  버전 3.14에서 변경: PNG, PGM, PPM 이미지 형식에 대한 지원이 추가되었습니다. 모양 이름과 이미지 파일 이름을 모두 지정할 수 있습니다.

**turtle.turtles()**
  화면에 있는 거북이의 리스트를 반환합니다.

  ```pycon
  >>> for turtle in screen.turtles():
  ...     turtle.color("red")
  ```

**turtle.window_height()**
  거북이 창의 높이를 반환합니다.

  ```python
  >>> screen.window_height()
  480
  ```

**turtle.window_width()**
  거북이 창의 너비를 반환합니다.

  ```python
  >>> screen.window_width()
  640
  ```

**turtle.save(*filename*, *, *overwrite=False*)**
  **매개변수:**
    - **filename** – 문자열
    - **overwrite** – 불리언

  현재 그림과 거북이들을 포스트스크립트(PostScript) 파일로 저장합니다. *filename*은 만들 파일의 경로입니다. `".ps"`나 `".eps"`로 끝나야 합니다. 해당 이름의 파일이 이미 존재하면, *overwrite*가 `True`가 아닌 한 [`FileExistsError`](../builtins/exceptions.md#FileExistsError "FileExistsError")가 발생합니다. *overwrite*는 `overwrite=True`처럼 이름으로 지정해야 합니다.

  ```pycon
  >>> screen.save("my_drawing.ps")
  >>> screen.save("my_drawing.ps", overwrite=True)
  ```

  버전 3.14에 추가.

#### Screen 전용 메서드

**turtle.bye()**
  거북이 그래픽 창을 닫습니다.

**turtle.exitonclick()**
  화면의 마우스 클릭에 [`bye()`](#turtle.bye "turtle.bye")를 연결하고 이벤트 루프를 시작합니다. 그러면 화면을 클릭할 때 거북이 그래픽 창이 닫힙니다. 구성값 `using_IDLE`이 `True`이면, 이벤트 루프가 시작되지 않습니다. [`mainloop()`](#turtle.mainloop "turtle.mainloop")를 참조하세요.

**turtle.setup(*width=_CFG['width']*, *height=_CFG['height']*, *startx=_CFG['leftright']*, *starty=_CFG['topbottom']*)**
  **매개변수:**
    - **width** – 정수 또는 float
    - **height** – 정수 또는 float
    - **startx** – 정수나 `None`
    - **starty** – 정수나 `None`

  메인 창의 크기와 위치를 설정합니다.

  *width*와 *height*는 창의 크기입니다. 정수이면 픽셀 단위의 크기이고, float이면 화면에 대한 비율이므로 0.5는 화면의 절반입니다. 기본값은 화면 너비의 50%와 화면 높이의 75%입니다.

  *startx*와 *starty*는 창의 위치입니다. 양수이면 화면의 왼쪽과 위쪽 가장자리로부터의 픽셀 단위 거리이고, 음수이면 오른쪽과 아래쪽 가장자리로부터의 거리입니다. `None`이면, 창은 해당 방향에서 중앙에 놓입니다.

  모든 인자의 기본값은 구성 딕셔너리에 저장되며 `turtle.cfg` 파일로 변경할 수 있습니다.

  ```pycon
  >>> screen.setup(width=200, height=200, startx=0, starty=0)
  >>> # sets window to 200x200 pixels, in upper left of screen
  >>> screen.setup(width=0.75, height=0.5)
  >>> # sets window to 75% of screen by 50% of screen and centers
  ```

**turtle.title(*titlestring*)**
  **매개변수:**
    **titlestring** – 문자열

  거북이 창의 제목을 *titlestring*으로 설정합니다. 제목은 거북이 그래픽 창의 제목 표시줄에 표시됩니다.

  ```pycon
  >>> screen.title("Welcome to the turtle zoo!")
  ```

### 공개 클래스

**class turtle.RawTurtle(*canvas*)**

**class turtle.RawPen(*canvas*)**
  **매개변수:**
    **canvas** – `tkinter.Canvas`, [`ScrolledCanvas`](#turtle.ScrolledCanvas "turtle.ScrolledCanvas")나 [`TurtleScreen`](#turtle.TurtleScreen "turtle.TurtleScreen")

  거북이를 만듭니다. 이 거북이는 [거북이 메서드와 함수](#turtle-methods)에 설명된 모든 메서드를 갖습니다.

**class turtle.Turtle**
  RawTurtle의 서브 클래스. 인터페이스는 같지만 처음 필요할 때 자동으로 생성된 기본 [`Screen`](#turtle.Screen "turtle.Screen") 객체에 그립니다.

**class turtle.TurtleScreen(*cv*)**
  **매개변수:**
    **cv** – `tkinter.Canvas`

  위에서 설명한 [`bgcolor()`](#turtle.bgcolor "turtle.bgcolor")와 같은 화면 지향 메서드를 제공합니다.

**class turtle.Screen**
  [네 개의 메서드가 추가된](#screenspecific) [`TurtleScreen`](#turtle.TurtleScreen "turtle.TurtleScreen")의 서브 클래스입니다. `Screen()`을 호출하면 단일 화면 객체를 반환합니다. 아직 존재하지 않으면 만들어지고, 그렇지 않으면 기존 객체가 반환됩니다.

**class turtle.ScrolledCanvas(*master*)**
  **매개변수:**
    **master** – Tkinter 위젯

  스크롤 막대가 추가된 Tkinter 캔버스입니다. *master*는 이를 포함하는 위젯입니다. [`Screen`](#turtle.Screen "turtle.Screen") 클래스에서 사용되므로, 이 클래스는 거북이의 놀이터로 ScrolledCanvas를 자동으로 제공합니다.

**class turtle.Shape(*type_*, *data=None*)**
  **매개변수:**
    - **type_** – 문자열
    - **data** – *type_*에 따라 다름

  모양을 모델링하는 데이터 구조. *type_*은 문자열 “polygon”, “image”, “compound” 중 하나입니다. *data*가 무엇이어야 하는지는 *type_*에 따라 다릅니다. “polygon”이면 좌표 쌍의 튜플, “image”이면 이미지(내부적으로만 사용됩니다)이고, “compound”이면 복합 모양은 [`addcomponent()`](#turtle.Shape.addcomponent "turtle.Shape.addcomponent") 메서드를 사용하여 만들어지므로 `None`입니다.

  **addcomponent(*poly*, *fill*, *outline=None*)**
    **매개변수:**
      - **poly** – 숫자 쌍의 튜플
      - **fill** – 색상
      - **outline** – 색상 또는 `None`

    “compound” 유형의 모양에 구성 요소를 추가합니다. *poly*는 다각형, 즉 숫자 쌍의 튜플입니다. *fill*은 다각형을 채우는 색상이고 *outline*은 윤곽선의 색상입니다. *outline*이 주어지지 않으면, 윤곽선에도 *fill*이 사용됩니다.

    예:

    ```pycon
    >>> poly = ((0,0), (10,-5), (0,10), (-10,-5))
    >>> s = Shape("compound")
    >>> s.addcomponent(poly, "red", "blue")
    >>> # ... add more components and then use register_shape()
    ```

    [복합 모양을 사용하는 방법](#compoundshapes)을 참조하십시오.

**class turtle.Vec2D(*x*, *y*)**
  2차원 벡터 클래스. 터틀 그래픽을 구현하기 위한 도우미 클래스로 사용됩니다. 터틀 그래픽 프로그램에도 유용할 수 있습니다. 튜플에서 파생되기 때문에, 벡터는 튜플입니다!

  다음을 제공합니다 (*a*, *b*는 벡터, *k*는 번호):

  - `a + b` 벡터 덧셈
  - `a - b` 벡터 뺄셈
  - `a * b` 내적(inner product)
  - `k * a`와 `a * k` 스칼라를 사용한 곱셈
  - `abs(a)` a의 절댓값
  - `a.rotate(angle)` 회전

### 예외

`turtle` 모듈은 다음 예외를 정의합니다:

**exception turtle.TurtleGraphicsError**
  유효하지 않은 인자나 연산에 대해 발생합니다. 예를 들어, 잘못된 형식의 색상 문자열이 있습니다:

  ```pycon
  >>> turtle.color("blau")
  Traceback (most recent call last):
      ...
  turtle.TurtleGraphicsError: bad color string: blau
  ```

## 방법 안내서

이 섹션에서는 몇 가지 일반적인 거북이 사용 사례와 접근 방식을 다룹니다.

### 채우기를 자동으로 시작하고 끝내는 방법

파이썬 3.14부터는, [`begin_fill()`](#turtle.begin_fill "turtle.begin_fill")과 [`end_fill()`](#turtle.end_fill "turtle.end_fill") 대신 [`fill()`](#turtle.fill "turtle.fill") [컨텍스트 관리자](../glossary.md#term-context-manager)를 사용하여 채우기를 자동으로 시작하고 끝낼 수 있습니다. 예를 들면 다음과 같습니다:

```python
with fill():
    for i in range(4):
        forward(100)
        right(90)

forward(200)
```

위의 코드는 다음과 동등합니다:

```python
begin_fill()
for i in range(4):
    forward(100)
    right(90)
end_fill()

forward(200)
```

### 복합 모양을 사용하는 방법

다른 색상의 여러 다각형으로 구성된 복합 거북이 모양을 사용하려면, 아래 설명된 대로 도우미 클래스 [`Shape`](#turtle.Shape "turtle.Shape")을 명시적으로 사용해야 합니다:

1. “compound” 유형의 빈 [`Shape`](#turtle.Shape "turtle.Shape") 객체를 만듭니다.
2. [`addcomponent()`](#turtle.Shape.addcomponent "turtle.Shape.addcomponent") 메서드를 사용하여, 원하는 만큼 이 객체에 구성 요소를 추가합니다.

   예를 들면:

   ```pycon
   >>> s = Shape("compound")
   >>> poly1 = ((0,0), (10,-5), (0,10), (-10,-5))
   >>> s.addcomponent(poly1, "red", "blue")
   >>> poly2 = ((0,0), (10,-5), (-10,-5))
   >>> s.addcomponent(poly2, "blue", "red")
   ```
3. 이제 Shape를 Screen의 모양 리스트에 추가하고 사용합니다:

   ```pycon
   >>> register_shape("myshape", s)
   >>> shape("myshape")
   ```

### `turtle` 모듈 이름 공간을 사용하는 방법

`from turtle import *`를 사용하면 편리합니다. 하지만 이는 꽤 많은 객체를 임포트하며, 거북이 그래픽 이외의 작업을 수행하는 경우 이름 충돌의 위험이 있다는 점에 주의하세요 (다른 모듈을 임포트할 수 있는 스크립트에서 거북이 그래픽을 사용하는 경우 이는 더 큰 문제가 됩니다).

해결책은 `import turtle`을 사용하는 것입니다. `fd()`는 `turtle.fd()`가 되고, `width()`는 `turtle.width()`가 되는 식입니다. (“turtle”을 반복해서 입력하는 것이 지루해지면, 예를 들어 `import turtle as t`를 대신 사용하세요.)

### 스크립트에서 거북이 그래픽을 사용하는 방법

바로 위에서 설명한 대로 `turtle` 모듈 이름 공간을 사용하는 것이 좋습니다, 예를 들면:

```python
import turtle as t
from random import random

for i in range(100):
    steps = int(random() * 100)
    angle = int(random() * 360)
    t.right(angle)
    t.fd(steps)
```

하지만 또 다른 단계도 필요합니다. 스크립트가 끝나면 곧바로 파이썬이 거북이의 창도 닫기 때문입니다. 다음을:

```python
t.mainloop()
```

스크립트의 끝에 추가하세요. 이제 스크립트는 닫히기를 기다리며, 예를 들어 거북이 그래픽 창을 닫아서 종료될 때까지 끝나지 않습니다.

### 객체 지향 거북이 그래픽을 사용하는 방법

더 보기

[객체 지향 인터페이스에 대한 설명](#turtle-explanation)

매우 기본적인 입문 목적이거나 가능한 한 빨리 시도해보려는 것이 아니라면, 거북이 그래픽에 객체 지향 접근 방식을 사용하는 것이 더 일반적이고 훨씬 더 강력합니다. 예를 들어, 이 방식은 화면에 여러 거북이를 동시에 표시할 수 있게 합니다.

이 접근 방식에서, 다양한 거북이 명령은 객체(대부분 `Turtle` 객체)의 메서드입니다. 셸에서 객체 지향 접근 방식을 *사용할 수도* 있지만, 파이썬 스크립트에서 더 일반적입니다.

그러면 위의 예는 다음과 같이 됩니다:

```python
from turtle import Turtle
from random import random

t = Turtle()
for i in range(100):
    steps = int(random() * 100)
    angle = int(random() * 360)
    t.right(angle)
    t.fd(steps)

t.screen.mainloop()
```

마지막 줄에 주목하세요. `t.screen`은 Turtle 인스턴스가 존재하는 [`Screen`](#turtle.Screen "turtle.Screen")의 인스턴스입니다. 이는 거북이와 함께 자동으로 만들어집니다.

거북이의 화면은 사용자 정의할 수 있습니다, 예를 들면:

```python
t.screen.title('Object-oriented turtle demo')
t.screen.bgcolor("orange")
```

### `help()`를 사용하는 방법

Screen과 Turtle 클래스의 공개 메서드는 독스트링을 통해 광범위하게 설명됩니다. 파이썬 도움말 기능을 통해 온라인 도움말로 사용할 수 있습니다:

- IDLE을 사용할 때, 툴팁은 입력된 함수/메서드 호출의 서명과 독스트링의 처음 몇 줄을 보여줍니다.
- 메서드나 함수에 대해 [`help()`](../builtins/functions.md#help "help")를 호출하면 독스트링을 표시합니다:

  ```python
  >>> help(TurtleScreen.bgcolor)
  Help on function bgcolor in module turtle:

  bgcolor(self, *args)
      Return or set the background color of the TurtleScreen.

      Four input formats are allowed:
        - bgcolor()
          Return the current background color as a color specification
          string or as a tuple (see example).  May be used as input
          to another color(), pencolor(), fillcolor() or bgcolor() call.
        - bgcolor(colorstring)
          Set the background color to colorstring, which is a Tk color
          specification string, such as "red", "yellow", or "#33cc8c".
        - bgcolor((r, g, b))
          Set the background color to the RGB color represented by
          the tuple of r, g, and b.  Each of r, g, and b must be
          between 0 and colormode, where colormode is either 1.0 or 255
          (see colormode()).
        - bgcolor(r, g, b)
          Set the background color to the RGB color represented by
          r, g, and b.  Each of r, g, and b must be between 0 and
          colormode.

      Example (for a TurtleScreen instance named screen):
          >>> screen.bgcolor("orange")
          >>> screen.bgcolor()
          'orange'
          >>> screen.colormode(255)
          >>> screen.bgcolor("#800080")
          >>> screen.bgcolor()
          (128.0, 0.0, 128.0)

  >>> help(Turtle.penup)
  Help on function penup in module turtle:

  penup(self)
      Lift the pen.

      Aliases: penup | pu | up

      The turtle does not draw when it moves.
  ```
- 메서드에서 파생된 함수의 독스트링은 다음과 같이 수정된 형식을 갖습니다:

  ```python
  >>> help(bgcolor)
  Help on function bgcolor in module turtle:

  bgcolor(*args)
      Return or set the background color of the TurtleScreen.

      Four input formats are allowed:
        - bgcolor()
          Return the current background color as a color specification
          string or as a tuple (see example).  May be used as input
          to another color(), pencolor(), fillcolor() or bgcolor() call.
        - bgcolor(colorstring)
          Set the background color to colorstring, which is a Tk color
          specification string, such as "red", "yellow", or "#33cc8c".
        - bgcolor((r, g, b))
          Set the background color to the RGB color represented by
          the tuple of r, g, and b.  Each of r, g, and b must be
          between 0 and colormode, where colormode is either 1.0 or 255
          (see colormode()).
        - bgcolor(r, g, b)
          Set the background color to the RGB color represented by
          r, g, and b.  Each of r, g, and b must be between 0 and
          colormode.

      Example:
          >>> bgcolor("orange")
          >>> bgcolor()
          'orange'
          >>> colormode(255)
          >>> bgcolor("#800080")
          >>> bgcolor()
          (128.0, 0.0, 128.0)

  >>> help(penup)
  Help on function penup in module turtle:

  penup()
      Lift the pen.

      Aliases: penup | pu | up

      The turtle does not draw when it moves.
  ```

이러한 수정된 독스트링은 임포트 시점에 메서드에서 파생된 함수 정의와 함께 자동으로 만들어집니다.

### 독스트링을 다른 언어로 번역

키가 메서드 이름이고 값이 Screen과 Turtle 클래스의 공개 메서드의 독스트링인 딕셔너리를 만드는 유틸리티가 있습니다.

**turtle.write_docstringdict(*filename='turtle_docstringdict'*)**
  **매개변수:**
    **filename** – 문자열

  독스트링 딕셔너리를 파이썬 스크립트에 씁니다. 딕셔너리는 `filename.py` 파일에 기록됩니다. 이는 독스트링을 다른 언어로 번역하기 위한 템플릿 역할을 하기 위한 것입니다. 이 함수는 명시적으로 호출해야 합니다. 거북이 그래픽 클래스에서는 사용되지 않습니다.

여러분(또는 학생들)이 모국어로 된 온라인 도움말과 함께 `turtle`을 사용하려면, 독스트링을 번역하고 결과 파일을 예를 들어 `turtle_docstringdict_german.py`와 같은 이름으로 저장해야 합니다.

여러분의 `turtle.cfg` 파일에 적절한 항목이 있으면 임포트 시점에 이 딕셔너리를 읽고 원래 영어 독스트링을 대체합니다.

이 글을 쓰는 시점에는 독일어와 이탈리아어로 된 독스트링 딕셔너리가 있습니다. ([glingl@aon.at](mailto:glingl%40aon.at) 에 요청하십시오.)

### Screen과 Turtle을 구성하는 방법

내장된 기본 구성은 최상의 호환성을 유지하기 위해 기존 turtle 모듈의 외관과 동작을 모방합니다.

이 모듈의 특징을 더 잘 반영하거나 여러분의 필요에 더 잘 맞는 다른 구성을 사용하려면, 예를 들어 교실에서 사용하려면, 임포트 시 읽혀서 그 설정에 따라 구성을 수정하는 구성 파일 `turtle.cfg`를 준비할 수 있습니다.

내장 구성은 다음 `turtle.cfg`에 해당합니다:

```ini
width = 0.5
height = 0.75
leftright = None
topbottom = None
canvwidth = 400
canvheight = 300
mode = standard
colormode = 1.0
delay = 10
undobuffersize = 1000
shape = classic
pencolor = black
fillcolor = black
resizemode = noresize
visible = True
language = english
exampleturtle = turtle
examplescreen = screen
title = Python Turtle Graphics
using_IDLE = False
```

선택된 항목에 대한 간단한 설명:

- 처음 네 줄은 [`Screen.setup`](#turtle.setup "turtle.setup") 메서드의 인자에 해당합니다.
- 줄 5와 6은 [`Screen.screensize`](#turtle.screensize "turtle.screensize") 메서드의 인자에 해당합니다.
- *shape*는 arrow나 turtle과 같은 내장 모양 중 하나일 수 있습니다. 자세한 정보는 [`shape()`](#turtle.shape "turtle.shape")를 참조하세요.
- 채우기 색상을 사용하지 않으려면 (즉, 거북이를 투명하게 만들려면), `fillcolor = ""`라고 써야 합니다 (하지만 cfg 파일에서 비어 있지 않은 모든 문자열에는 따옴표가 없어야 합니다).
- 거북이의 외관이 상태를 반영하도록 하려면, `resizemode = auto`를 설정해야 합니다.
- 예를 들어 `language = italian`을 설정하면, 임포트 시 docstringdict `turtle_docstringdict_italian.py`가 로드됩니다 (임포트 경로에, 예를 들어 `turtle`과 같은 디렉터리에 있는 경우).
- *exampleturtle*과 *examplescreen* 항목은 독스트링에서 등장하는 이러한 객체들의 이름을 정의합니다. 메서드 독스트링을 함수 독스트링으로 변환하면 이러한 이름이 독스트링에서 삭제됩니다.
- *using_IDLE*: IDLE과 그 `-n` 스위치(“서브 프로세스 없음”)로 정기적으로 작업한다면 이를 `True`로 설정하세요. 그러면 [`exitonclick()`](#turtle.exitonclick "turtle.exitonclick")이 메인 루프로 진입하는 것을 막습니다.

`turtle`이 저장된 디렉터리에 `turtle.cfg` 파일이 있고, 현재 작업 디렉터리에 추가 파일이 있을 수 있습니다. 후자가 전자의 설정을 덮어씁니다.

`Lib/turtledemo` 디렉터리는 `turtle.cfg` 파일을 포함합니다. 예제로 공부하고 데모를 실행할 때 그 효과를 볼 수 있습니다 (바람직하게는 데모 뷰어 내에서는 아닙니다).

## 설명

거북이 객체는 화면 객체에 그림을 그리며, 거북이 객체 지향 인터페이스에는 이들을 만들고 서로 연관 짓는 데 사용할 수 있는 여러 주요 클래스가 있습니다.

[`Turtle`](#turtle.Turtle "turtle.Turtle") 인스턴스는 [`Screen`](#turtle.Screen "turtle.Screen") 인스턴스가 아직 없으면 자동으로 하나를 만듭니다.

`Turtle`은 [`RawTurtle`](#turtle.RawTurtle "turtle.RawTurtle")의 서브 클래스입니다. 이 베이스 클래스는 그리기 표면을 자동으로 만들지 *않으므로*, *캔버스*를 제공하거나 만들어야 합니다. *캔버스*는 `tkinter.Canvas`, [`ScrolledCanvas`](#turtle.ScrolledCanvas "turtle.ScrolledCanvas") 또는 [`TurtleScreen`](#turtle.TurtleScreen "turtle.TurtleScreen")일 수 있습니다.

[`TurtleScreen`](#turtle.TurtleScreen "turtle.TurtleScreen")은 거북이를 위한 기본 그리기 표면입니다. [`Screen`](#turtle.Screen "turtle.Screen")은 `TurtleScreen`의 서브 클래스이며, 외관(크기와 제목을 포함합니다)과 동작을 관리하기 위한 [몇 가지 추가 메서드](#screenspecific)를 포함합니다. `TurtleScreen`의 생성자에는 인자로 `tkinter.Canvas`나 [`ScrolledCanvas`](#turtle.ScrolledCanvas "turtle.ScrolledCanvas")가 필요합니다.

거북이 그래픽의 함수적 인터페이스는 `Turtle`과 `TurtleScreen`/`Screen`의 다양한 메서드를 사용합니다. 내부적으로, Screen 객체는 Screen 메서드에서 파생된 함수가 호출될 때마다 자동으로 만들어집니다. 마찬가지로, Turtle 메서드에서 파생된 함수가 호출될 때마다 Turtle 객체가 자동으로 생성됩니다.

화면에 여러 거북을 사용하려면, 객체 지향 인터페이스를 사용해야 합니다.

## `turtledemo` — 데모 스크립트

`turtledemo` 패키지에는 데모 스크립트 집합이 포함되어 있습니다. 이 스크립트는 다음과 같이 제공된 데모 뷰어를 사용하여 실행하고 볼 수 있습니다:

```python
python -m turtledemo
```

또는, 데모 스크립트를 개별적으로 실행할 수 있습니다. 예를 들면,

```python
python -m turtledemo.bytedesign
```

`turtledemo` 패키지 디렉터리에는 다음이 포함되어 있습니다:

- 스크립트의 소스 코드를 보고 동시에 실행하는 데 사용할 수 있는 데모 뷰어 `__main__.py`.
- `turtle` 모듈의 다양한 기능을 보여주는 여러 스크립트. Examples 메뉴를 통해 예제에 액세스할 수 있습니다. 독립적으로 실행할 수도 있습니다.
- 구성 파일을 작성하고 사용하는 방법의 예인 `turtle.cfg` 파일.

데모 스크립트는 다음과 같습니다:

| 이름 | 설명 | 기능 |
| --- | --- | --- |
| `bytedesign` | 복잡한 클래식 터틀 그래픽 패턴 | [`tracer()`](#turtle.tracer "turtle.tracer"), [`delay()`](#turtle.delay "turtle.delay"), [`update()`](#turtle.update "turtle.update") |
| `chaos` | 베르홀스트(Verhulst) 동역학의 그래프를 그립니다, 컴퓨터의 계산이 때때로 상식적인 기대에 반하는 결과를 생 할 수 있음을 보여줍니다 | 세계 좌표 |
| `clock` | 컴퓨터의 시간을 보여주는 아날로그 시계 | 시계 바늘 역할을 하는 거북이, [`ontimer()`](#turtle.ontimer "turtle.ontimer") |
| `colormixer` | r, g, b 실험 | [`ondrag()`](#turtle.ondrag "turtle.ondrag") |
| `forest` | 3개의 너비 우선 나무 | 무작위화 |
| `fractalcurves` | 힐버트(Hilbert)와 코흐(Koch) 곡선 | 재귀 |
| `lindenmayer` | 민속 수학 (인도의 콜람(kolam)) | L-System |
| `minimal_hanoi` | 하노이의 탑 | 하노이 원반으로 사용되는 직사각형 거북이 ([`shape()`](#turtle.shape "turtle.shape"), [`shapesize()`](#turtle.shapesize "turtle.shapesize")) |
| `nim` | 3개의 막대 더미로 컴퓨터와 고전적인 님 게임을 합니다. | 님 막대로 쓰는 거북, 이벤트 구동 (마우스, 키보드) |
| `paint` | 극도로 단순한 그리기 프로그램 | [`onclick()`](#turtle.onclick "turtle.onclick") |
| `peace` | 기초 | 거북이: 외관과 애니메이션 |
| `penrose` | 연과 다트가 있는 비주기적 타일링 | [`stamp()`](#turtle.stamp "turtle.stamp") |
| `planet_and_moon` | 중력 시스템 시뮬레이션 | 복합 모양, [`Vec2D`](#turtle.Vec2D "turtle.Vec2D") |
| `rosette` | 거북이 그래픽에 관한 위키피디아 문서에 나온 패턴 | [`clone()`](#turtle.clone "turtle.clone"), [`undo()`](#turtle.undo "turtle.undo") |
| `round_dance` | 반대 방향으로 쌍으로 회전하는 춤추는 거북이 | 복합 모양, [`clone()`](#turtle.clone "turtle.clone"), [`shapesize()`](#turtle.shapesize "turtle.shapesize"), [`tilt()`](#turtle.tilt "turtle.tilt"), [`get_shapepoly()`](#turtle.get_shapepoly "turtle.get_shapepoly"), [`update()`](#turtle.update "turtle.update") |
| `sorting_animate` | 여러 정렬 방법의 시각적 데모 | 간단한 정렬, 무작위화 |
| `tree` | (그래픽) 너비 우선 나무 (제너레이터 사용) | [`clone()`](#turtle.clone "turtle.clone") |
| `two_canvases` | 간단한 디자인 | 두 캔버스의 거북이 |
| `yinyang` | 또 하나의 기초 예제 | [`circle()`](#turtle.circle "turtle.circle") |

즐기세요!
