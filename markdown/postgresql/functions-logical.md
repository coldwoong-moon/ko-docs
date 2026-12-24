<!-- 원문: https://www.postgresql.org/docs/19/functions-logical.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.1. 논리 연산자 {#FUNCTIONS-LOGICAL}

일반적인 논리 연산자를 사용할 수 있습니다.

```text
boolean AND boolean → boolean
boolean OR boolean → boolean
NOT boolean → boolean
```

SQL은 참, 거짓, 그리고 "알 수 없음"을 나타내는 `null`로 이루어진 3값 논리 체계를 사용합니다. 다음 진리표를 살펴보세요.

| `a` | `b` | `a` AND `b` | `a` OR `b` |
| --- | --- | --- | --- |
| TRUE | TRUE | TRUE | TRUE |
| TRUE | FALSE | FALSE | TRUE |
| TRUE | NULL | NULL | TRUE |
| FALSE | FALSE | FALSE | FALSE |
| FALSE | NULL | FALSE | NULL |
| NULL | NULL | NULL | NULL |

| `a` | NOT `a` |
| --- | --- |
| TRUE | FALSE |
| FALSE | TRUE |
| NULL | NULL |

연산자 `AND`와 `OR`은 교환 법칙이 성립합니다. 즉 결과에 영향을 주지 않고 왼쪽과 오른쪽 피연산자를 바꿀 수 있습니다. (하지만 왼쪽 피연산자가 오른쪽 피연산자보다 먼저 평가된다는 보장은 없습니다. 하위 표현식의 평가 순서에 관한 자세한 정보는 [4.2.14절](sql-expressions.md#SYNTAX-EXPRESS-EVAL)을 참고하세요.)
