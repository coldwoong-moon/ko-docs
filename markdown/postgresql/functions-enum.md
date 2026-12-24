<!-- 원문: https://www.postgresql.org/docs/19/functions-enum.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.10. 열거형 지원 함수 {#FUNCTIONS-ENUM}

열거형([8.7절](datatype-enum.md)에서 설명)에는 열거형의 특정 값을 하드코딩하지 않고 더 깔끔하게 프로그래밍할 수 있게 하는 몇 가지 함수가 있습니다. 이 함수들은 [표 9.35](#FUNCTIONS-ENUM-TABLE)에 나열되어 있습니다. 예제에서는 다음과 같이 만든 열거형을 가정합니다.

```sql
CREATE TYPE rainbow AS ENUM ('red', 'orange', 'yellow', 'green', 'blue', 'purple');
```

<a id="FUNCTIONS-ENUM-TABLE"></a>**표 9.35. 열거형 지원 함수**

| 함수<br>설명<br>예 |
| --- |
| `enum_first ( anyenum )` → `anyenum`<br>입력 열거형의 첫 번째 값을 반환합니다.<br>`enum_first(null::rainbow)` → `red` |
| `enum_last ( anyenum )` → `anyenum`<br>입력 열거형의 마지막 값을 반환합니다.<br>`enum_last(null::rainbow)` → `purple` |
| `enum_range ( anyenum )` → `anyarray`<br>입력 열거형의 모든 값을 정렬된 배열로 반환합니다.<br>`enum_range(null::rainbow)` → `{red,orange,yellow,​green,blue,purple}` |
| `enum_range ( anyenum, anyenum )` → `anyarray`<br>주어진 두 열거형 값 사이의 범위를 정렬된 배열로 반환합니다. 두 값은 같은 열거형이어야 합니다. 첫 번째 매개변수가 null이면 결과는 열거형의 첫 번째 값부터 시작합니다. 두 번째 매개변수가 null이면 결과는 열거형의 마지막 값에서 끝납니다.<br>`enum_range('orange'::rainbow, 'green'::rainbow)` → `{orange,yellow,green}`<br>`enum_range(NULL, 'green'::rainbow)` → `{red,orange,​yellow,green}`<br>`enum_range('orange'::rainbow, NULL)` → `{orange,yellow,green,​blue,purple}` |

`enum_range`의 인수 두 개짜리 형식을 제외하면, 이 함수들은 전달된 특정 값을 무시하고 선언된 데이터 타입에만 관심을 둔다는 점에 주목하세요. null이나 그 타입의 특정 값 가운데 어느 것을 전달해도 결과는 같습니다. 이 함수들은 예제에서 사용한 것처럼 하드코딩된 타입 이름보다 테이블 열이나 함수 인수에 적용하는 것이 더 일반적입니다.
