<!-- 원문: https://www.postgresql.org/docs/19/functions-geometry.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.11. 기하 함수와 연산자 {#FUNCTIONS-GEOMETRY}

기하 타입 `point`, `box`, `lseg`, `line`, `path`, `polygon`, `circle`에는 [표 9.36](#FUNCTIONS-GEOMETRY-OP-TABLE), [표 9.37](#FUNCTIONS-GEOMETRY-FUNC-TABLE), [표 9.38](#FUNCTIONS-GEOMETRY-CONV-TABLE)에 나온 것처럼 많은 네이티브 지원 함수와 연산자가 있습니다.

<a id="FUNCTIONS-GEOMETRY-OP-TABLE"></a>**표 9.36. 기하 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `geometric_type + point` → `geometric_type`<br>두 번째 `point`의 좌표를 첫 번째 인수의 각 점의 좌표에 더하여 평행 이동을 수행합니다. `point`, `box`, `path`, `circle`에 사용할 수 있습니다.<br>`box '(1,1),(0,0)' + point '(2,0)'` → `(3,1),(2,0)` |
| `path + path` → `path`<br>두 개의 열린 경로를 연결합니다(어느 한 경로가 닫혀 있으면 NULL을 반환).<br>`path '[(0,0),(1,1)]' + path '[(2,2),(3,3),(4,4)]'` → `[(0,0),(1,1),(2,2),(3,3),(4,4)]` |
| `geometric_type - point` → `geometric_type`<br>첫 번째 인수의 각 점의 좌표에서 두 번째 `point`의 좌표를 빼서 평행 이동을 수행합니다. `point`, `box`, `path`, `circle`에 사용할 수 있습니다.<br>`box '(1,1),(0,0)' - point '(2,0)'` → `(-1,1),(-2,0)` |
| `geometric_type * point` → `geometric_type`<br>첫 번째 인수의 각 점에 두 번째 `point`를 곱합니다(점을 실수부와 허수부로 표현한 복소수로 취급하여 표준 복소수 곱셈을 수행). 두 번째 `point`를 벡터로 해석하면, 이는 객체의 크기와 원점으로부터의 거리를 벡터의 길이만큼 확대하고, `x` 축에 대한 벡터의 각도만큼 원점을 중심으로 시계 반대 방향으로 회전하는 것과 같습니다. `point`, `box`,[^1] `path`, `circle`에 사용할 수 있습니다.<br>`path '((0,0),(1,0),(1,1))' * point '(3.0,0)'` → `((0,0),(3,0),(3,3))`<br>`path '((0,0),(1,0),(1,1))' * point(cosd(45), sind(45))` → `((0,0),​(0.7071067811865475,0.7071067811865475),​(0,1.414213562373095))` |
| `geometric_type / point` → `geometric_type`<br>첫 번째 인수의 각 점을 두 번째 `point`로 나눕니다(점을 실수부와 허수부로 표현한 복소수로 취급하여 표준 복소수 나눗셈을 수행). 두 번째 `point`를 벡터로 해석하면, 이는 객체의 크기와 원점으로부터의 거리를 벡터의 길이만큼 축소하고, `x` 축에 대한 벡터의 각도만큼 원점을 중심으로 시계 방향으로 회전하는 것과 같습니다. `point`, `box`,[^1] `path`, `circle`에 사용할 수 있습니다.<br>`path '((0,0),(1,0),(1,1))' / point '(2.0,0)'` → `((0,0),(0.5,0),(0.5,0.5))`<br>`path '((0,0),(1,0),(1,1))' / point(cosd(45), sind(45))` → `((0,0),​(0.7071067811865476,-0.7071067811865476),​(1.4142135623730951,0))` |
| `@-@ geometric_type` → `double precision`<br>전체 길이를 계산합니다. `lseg`, `path`에 사용할 수 있습니다.<br>`@-@ path '[(0,0),(1,0),(1,1)]'` → `2` |
| `@@ geometric_type` → `point`<br>중심점을 계산합니다. `box`, `lseg`, `polygon`, `circle`에 사용할 수 있습니다.<br>`@@ box '(2,2),(0,0)'` → `(1,1)` |
| `# geometric_type` → `integer`<br>점의 개수를 반환합니다. `path`, `polygon`에 사용할 수 있습니다.<br>`# path '((1,0),(0,1),(-1,0))'` → `3` |
| `geometric_type # geometric_type` → `point`<br>교차점을 계산하고, 없으면 NULL을 반환합니다. `lseg`, `line`에 사용할 수 있습니다.<br>`lseg '[(0,0),(1,1)]' # lseg '[(1,0),(0,1)]'` → `(0.5,0.5)` |
| `box # box` → `box`<br>두 상자의 교집합을 계산하고, 없으면 NULL을 반환합니다.<br>`box '(2,2),(-1,-1)' # box '(1,1),(-2,-2)'` → `(1,1),(-1,-1)` |
| `geometric_type ## geometric_type` → `point`<br>두 번째 객체 위에서 첫 번째 객체에 가장 가까운 점을 계산합니다. 다음 타입 쌍에 사용할 수 있습니다. (`point`, `box`), (`point`, `lseg`), (`point`, `line`), (`lseg`, `box`), (`lseg`, `lseg`), (`line`, `lseg`).<br>`point '(0,0)' ## lseg '[(2,0),(0,2)]'` → `(1,1)` |
| `geometric_type <-> geometric_type` → `double precision`<br>객체 사이의 거리를 계산합니다. 일곱 가지 기하 타입 모두, `point`와 다른 기하 타입의 모든 조합, 그리고 다음 추가 타입 쌍에 사용할 수 있습니다. (`box`, `lseg`), (`lseg`, `line`), (`polygon`, `circle`)(그리고 순서를 바꾼 경우).<br>`circle '<(0,0),1>' <-> circle '<(5,0),1>'` → `3` |
| `geometric_type @> geometric_type` → `boolean`<br>첫 번째 객체가 두 번째 객체를 포함하는가? 다음 타입 쌍에 사용할 수 있습니다. (`box`, `point`), (`box`, `box`), (`path`, `point`), (`polygon`, `point`), (`polygon`, `polygon`), (`circle`, `point`), (`circle`, `circle`).<br>`circle '<(0,0),2>' @> point '(1,1)'` → `t` |
| `geometric_type <@ geometric_type` → `boolean`<br>첫 번째 객체가 두 번째 객체 안에 포함되거나 그 위에 있는가? 다음 타입 쌍에 사용할 수 있습니다. (`point`, `box`), (`point`, `lseg`), (`point`, `line`), (`point`, `path`), (`point`, `polygon`), (`point`, `circle`), (`box`, `box`), (`lseg`, `box`), (`lseg`, `line`), (`polygon`, `polygon`), (`circle`, `circle`).<br>`point '(1,1)' <@ circle '<(0,0),2>'` → `t` |
| `geometric_type && geometric_type` → `boolean`<br>이 객체들이 겹치는가? (공통점이 하나라도 있으면 참입니다.) `box`, `polygon`, `circle`에 사용할 수 있습니다.<br>`box '(1,1),(0,0)' && box '(2,2),(0,0)'` → `t` |
| `geometric_type << geometric_type` → `boolean`<br>첫 번째 객체가 완전히 두 번째 객체의 왼쪽에 있는가? `point`, `box`, `polygon`, `circle`에 사용할 수 있습니다.<br>`circle '<(0,0),1>' << circle '<(5,0),1>'` → `t` |
| `geometric_type >> geometric_type` → `boolean`<br>첫 번째 객체가 완전히 두 번째 객체의 오른쪽에 있는가? `point`, `box`, `polygon`, `circle`에 사용할 수 있습니다.<br>`circle '<(5,0),1>' >> circle '<(0,0),1>'` → `t` |
| `geometric_type &< geometric_type` → `boolean`<br>첫 번째 객체가 두 번째 객체의 오른쪽으로 벗어나지 않는가? `box`, `polygon`, `circle`에 사용할 수 있습니다.<br>`box '(1,1),(0,0)' &< box '(2,2),(0,0)'` → `t` |
| `geometric_type &> geometric_type` → `boolean`<br>첫 번째 객체가 두 번째 객체의 왼쪽으로 벗어나지 않는가? `box`, `polygon`, `circle`에 사용할 수 있습니다.<br>`box '(3,3),(0,0)' &> box '(2,2),(0,0)'` → `t` |
| `geometric_type <<| geometric_type` → `boolean`<br>첫 번째 객체가 완전히 두 번째 객체의 아래에 있는가? `point`, `box`, `polygon`, `circle`에 사용할 수 있습니다.<br>`box '(3,3),(0,0)' <<| box '(5,5),(3,4)'` → `t` |
| `geometric_type |>> geometric_type` → `boolean`<br>첫 번째 객체가 완전히 두 번째 객체의 위에 있는가? `point`, `box`, `polygon`, `circle`에 사용할 수 있습니다.<br>`box '(5,5),(3,4)' |>> box '(3,3),(0,0)'` → `t` |
| `geometric_type &<| geometric_type` → `boolean`<br>첫 번째 객체가 두 번째 객체의 위로 벗어나지 않는가? `box`, `polygon`, `circle`에 사용할 수 있습니다.<br>`box '(1,1),(0,0)' &<| box '(2,2),(0,0)'` → `t` |
| `geometric_type |&> geometric_type` → `boolean`<br>첫 번째 객체가 두 번째 객체의 아래로 벗어나지 않는가? `box`, `polygon`, `circle`에 사용할 수 있습니다.<br>`box '(3,3),(0,0)' |&> box '(2,2),(0,0)'` → `t` |
| `box <^ box` → `boolean`<br>첫 번째 객체가 두 번째 객체의 아래에 있는가(변이 닿는 것을 허용)?<br>`box '((1,1),(0,0))' <^ box '((2,2),(1,1))'` → `t` |
| `box >^ box` → `boolean`<br>첫 번째 객체가 두 번째 객체의 위에 있는가(변이 닿는 것을 허용)?<br>`box '((2,2),(1,1))' >^ box '((1,1),(0,0))'` → `t` |
| `geometric_type ?# geometric_type` → `boolean`<br>이 객체들이 교차하는가? 다음 타입 쌍에 사용할 수 있습니다. (`box`, `box`), (`lseg`, `box`), (`lseg`, `lseg`), (`lseg`, `line`), (`line`, `box`), (`line`, `line`), (`path`, `path`).<br>`lseg '[(-1,0),(1,0)]' ?# box '(2,2),(-2,-2)'` → `t` |
| `?- line` → `boolean`<br>`?- lseg` → `boolean`<br>선이 수평인가?<br>`?- lseg '[(-1,0),(1,0)]'` → `t` |
| `point ?- point` → `boolean`<br>점들이 수평으로 정렬되어 있는가(즉, y 좌표가 같은가)?<br>`point '(1,0)' ?- point '(0,0)'` → `t` |
| `?| line` → `boolean`<br>`?| lseg` → `boolean`<br>선이 수직인가?<br>`?| lseg '[(-1,0),(1,0)]'` → `f` |
| `point ?| point` → `boolean`<br>점들이 수직으로 정렬되어 있는가(즉, x 좌표가 같은가)?<br>`point '(0,1)' ?| point '(0,0)'` → `t` |
| `line ?-| line` → `boolean`<br>`lseg ?-| lseg` → `boolean`<br>선들이 서로 수직인가?<br>`lseg '[(0,0),(0,1)]' ?-| lseg '[(0,0),(1,0)]'` → `t` |
| `line ?|| line` → `boolean`<br>`lseg ?|| lseg` → `boolean`<br>선들이 평행한가?<br>`lseg '[(-1,0),(1,0)]' ?|| lseg '[(-1,2),(1,2)]'` → `t` |
| `geometric_type ~= geometric_type` → `boolean`<br>이 객체들이 같은가? `point`, `box`, `polygon`, `circle`에 사용할 수 있습니다.<br>`polygon '((0,0),(1,1))' ~= polygon '((1,1),(0,0))'` → `t` |

!!! caution "Caution"

    "같음(same as)" 연산자 `~=`는 `point`, `box`, `polygon`, `circle` 타입에 대한 일반적인 같음 개념을 나타낸다는 점에 유의하세요. 일부 기하 타입에는 `=` 연산자도 있지만 `=`는 *면적*이 같은지만 비교합니다. 다른 스칼라 비교 연산자(`<=` 등)도 이 타입들에 사용할 수 있는 경우 마찬가지로 면적을 비교합니다.

!!! note "Note"

    PostgreSQL 14 이전에는 점이 완전히 아래/위에 있는지 비교하는 연산자 `point <<| point`와 `point |>> point`를 각각 `<^`와 `>^`라고 했습니다. 이 이름은 아직 사용할 수 있지만 더 이상 사용이 권장되지 않으며 결국 제거될 예정입니다.

<a id="FUNCTIONS-GEOMETRY-FUNC-TABLE"></a>**표 9.37. 기하 함수**

| 함수<br>설명<br>예 |
| --- |
| `area ( geometric_type )` → `double precision`<br>면적을 계산합니다. `box`, `path`, `circle`에 사용할 수 있습니다. `path` 입력은 닫혀 있어야 하며, 그러지 않으면 NULL이 반환됩니다. 또한 `path`가 자기 자신과 교차하면 결과가 의미 없을 수 있습니다.<br>`area(box '(2,2),(0,0)')` → `4` |
| `center ( geometric_type )` → `point`<br>중심점을 계산합니다. `box`, `circle`에 사용할 수 있습니다.<br>`center(box '(1,2),(0,0)')` → `(0.5,1)` |
| `diagonal ( box )` → `lseg`<br>상자의 대각선을 선분으로 추출합니다(`lseg(box)`와 같음).<br>`diagonal(box '(1,2),(0,0)')` → `[(1,2),(0,0)]` |
| `diameter ( circle )` → `double precision`<br>원의 지름을 계산합니다.<br>`diameter(circle '<(0,0),2>')` → `4` |
| `height ( box )` → `double precision`<br>상자의 수직 크기를 계산합니다.<br>`height(box '(1,2),(0,0)')` → `2` |
| `isclosed ( path )` → `boolean`<br>경로가 닫혀 있는가?<br>`isclosed(path '((0,0),(1,1),(2,0))')` → `t` |
| `isopen ( path )` → `boolean`<br>경로가 열려 있는가?<br>`isopen(path '[(0,0),(1,1),(2,0)]')` → `t` |
| `length ( geometric_type )` → `double precision`<br>전체 길이를 계산합니다. `lseg`, `path`에 사용할 수 있습니다.<br>`length(path '((-1,0),(1,0))')` → `4` |
| `npoints ( geometric_type )` → `integer`<br>점의 개수를 반환합니다. `path`, `polygon`에 사용할 수 있습니다.<br>`npoints(path '[(0,0),(1,1),(2,0)]')` → `3` |
| `pclose ( path )` → `path`<br>경로를 닫힌 형식으로 변환합니다.<br>`pclose(path '[(0,0),(1,1),(2,0)]')` → `((0,0),(1,1),(2,0))` |
| `popen ( path )` → `path`<br>경로를 열린 형식으로 변환합니다.<br>`popen(path '((0,0),(1,1),(2,0))')` → `[(0,0),(1,1),(2,0)]` |
| `radius ( circle )` → `double precision`<br>원의 반지름을 계산합니다.<br>`radius(circle '<(0,0),2>')` → `2` |
| `slope ( point, point )` → `double precision`<br>두 점을 지나는 직선의 기울기를 계산합니다.<br>`slope(point '(0,0)', point '(2,1)')` → `0.5` |
| `width ( box )` → `double precision`<br>상자의 수평 크기를 계산합니다.<br>`width(box '(1,2),(0,0)')` → `1` |

<a id="FUNCTIONS-GEOMETRY-CONV-TABLE"></a>**표 9.38. 기하 타입 변환 함수**

| 함수<br>설명<br>예 |
| --- |
| `box ( circle )` → `box`<br>원에 내접하는 상자를 계산합니다.<br>`box(circle '<(0,0),2>')` → `(1.414213562373095,1.414213562373095),​(-1.414213562373095,-1.414213562373095)` |
| `box ( point )` → `box`<br>점을 빈 상자로 변환합니다.<br>`box(point '(1,0)')` → `(1,0),(1,0)` |
| `box ( point, point )` → `box`<br>임의의 두 꼭짓점을 상자로 변환합니다.<br>`box(point '(0,1)', point '(1,0)')` → `(1,1),(0,0)` |
| `box ( polygon )` → `box`<br>다각형의 경계 상자를 계산합니다.<br>`box(polygon '((0,0),(1,1),(2,0))')` → `(2,1),(0,0)` |
| `bound_box ( box, box )` → `box`<br>두 상자의 경계 상자를 계산합니다.<br>`bound_box(box '(1,1),(0,0)', box '(4,4),(3,3)')` → `(4,4),(0,0)` |
| `circle ( box )` → `circle`<br>상자를 둘러싸는 가장 작은 원을 계산합니다.<br>`circle(box '(1,1),(0,0)')` → `<(0.5,0.5),0.7071067811865476>` |
| `circle ( point, double precision )` → `circle`<br>중심과 반지름으로 원을 생성합니다.<br>`circle(point '(0,0)', 2.0)` → `<(0,0),2>` |
| `circle ( polygon )` → `circle`<br>다각형을 원으로 변환합니다. 원의 중심은 다각형 점들의 위치 평균이고, 반지름은 그 중심에서 다각형 점들까지의 평균 거리입니다.<br>`circle(polygon '((0,0),(1,3),(2,0))')` → `<(1,1),1.6094757082487299>` |
| `line ( point, point )` → `line`<br>두 점을 그 점들을 지나는 직선으로 변환합니다.<br>`line(point '(-1,0)', point '(1,0)')` → `{0,-1,0}` |
| `lseg ( box )` → `lseg`<br>상자의 대각선을 선분으로 추출합니다.<br>`lseg(box '(1,0),(-1,0)')` → `[(1,0),(-1,0)]` |
| `lseg ( point, point )` → `lseg`<br>두 끝점으로 선분을 생성합니다.<br>`lseg(point '(-1,0)', point '(1,0)')` → `[(-1,0),(1,0)]` |
| `path ( polygon )` → `path`<br>다각형을 같은 점 목록을 가진 닫힌 경로로 변환합니다.<br>`path(polygon '((0,0),(1,1),(2,0))')` → `((0,0),(1,1),(2,0))` |
| `point ( double precision, double precision )` → `point`<br>좌표로 점을 생성합니다.<br>`point(23.4, -44.5)` → `(23.4,-44.5)` |
| `point ( box )` → `point`<br>상자의 중심을 계산합니다.<br>`point(box '(1,0),(-1,0)')` → `(0,0)` |
| `point ( circle )` → `point`<br>원의 중심을 계산합니다.<br>`point(circle '<(0,0),2>')` → `(0,0)` |
| `point ( lseg )` → `point`<br>선분의 중심을 계산합니다.<br>`point(lseg '[(-1,0),(1,0)]')` → `(0,0)` |
| `point ( polygon )` → `point`<br>다각형의 중심(다각형 점들의 위치 평균)을 계산합니다.<br>`point(polygon '((0,0),(1,1),(2,0))')` → `(1,0.3333333333333333)` |
| `polygon ( box )` → `polygon`<br>상자를 점 4개짜리 다각형으로 변환합니다.<br>`polygon(box '(1,1),(0,0)')` → `((0,0),(0,1),(1,1),(1,0))` |
| `polygon ( circle )` → `polygon`<br>원을 점 12개짜리 다각형으로 변환합니다.<br>`polygon(circle '<(0,0),2>')` → `((-2,0),​(-1.7320508075688774,0.9999999999999999),​(-1.0000000000000002,1.7320508075688772),​(-1.2246063538223773e-16,2),​(0.9999999999999996,1.7320508075688774),​(1.732050807568877,1.0000000000000007),​(2,2.4492127076447545e-16),​(1.7320508075688776,-0.9999999999999994),​(1.0000000000000009,-1.7320508075688767),​(3.673819061467132e-16,-2),​(-0.9999999999999987,-1.732050807568878),​(-1.7320508075688767,-1.0000000000000009))` |
| `polygon ( integer, circle )` → `polygon`<br>원을 점 `n`개짜리 다각형으로 변환합니다.<br>`polygon(4, circle '<(3,0),1>')` → `((2,0),​(3,1),​(4,1.2246063538223773e-16),​(3,-1))` |
| `polygon ( path )` → `polygon`<br>닫힌 경로를 같은 점 목록을 가진 다각형으로 변환합니다.<br>`polygon(path '((0,0),(1,1),(2,0))')` → `((0,0),(1,1),(2,0))` |

`point`의 두 구성 숫자는 점이 인덱스 0과 1을 가진 배열인 것처럼 접근할 수 있습니다. 예를 들어 `t.p`가 `point` 열이면 `SELECT p[0] FROM t`는 X 좌표를 가져오고 `UPDATE t SET p[1] = ...`은 Y 좌표를 바꿉니다. 같은 방식으로 `box`나 `lseg` 타입의 값은 `point` 값 두 개의 배열로 취급할 수 있습니다.

[^1]: 이 연산자로 상자를 "회전"하면 꼭짓점만 이동합니다. 상자의 변은 여전히 축과 평행한 것으로 간주됩니다. 따라서 진짜 회전처럼 상자의 크기가 보존되지는 않습니다.
