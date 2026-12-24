<!-- 원문: https://redis.io/docs/latest/develop/data-types/vector-sets/filtered-search/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 필터 표현식

필터 표현식을 사용해 Redis 벡터 집합의 벡터 유사도 결과 좁히기

## 개요

필터링된 검색을 사용하면 벡터 유사도 검색을 스칼라 필터링과 결합할 수 있습니다. 벡터 집합의 요소에 JSON 속성을 연결한 다음 [`VSIM`](https://redis.io/docs/latest/commands/vsim/) 쿼리에서 그 속성을 사용하여 결과를 필터링할 수 있습니다.

이를 통해 다음과 같은 쿼리를 할 수 있습니다.

```bash
VSIM movies VALUES 3 0.5 0.8 0.2 FILTER '.year >= 1980 and .rating > 7'
```

## 속성 할당하기

`SETATTR` 인수를 사용하여 새 벡터를 추가할 때 속성을 연결할 수 있습니다.

```bash
VADD vset VALUES 3 1 1 1 a SETATTR '{"year": 1950}'
```

또는 나중에 [`VSETATTR`](https://redis.io/docs/latest/commands/vsetattr/) 명령으로 업데이트할 수 있습니다.

```bash
VSETATTR vset a '{"year": 1960}'
```

[`VGETATTR`](https://redis.io/docs/latest/commands/vgetattr/) 명령으로 속성을 가져올 수 있습니다.

```bash
VGETATTR vset a
```

## 유사도 검색에서 필터링하기

속성으로 필터링하려면 [`VSIM`](https://redis.io/docs/latest/commands/vsim/) 명령에 `FILTER` 옵션을 전달합니다.

```bash
VSIM vset VALUES 3 0 0 0 FILTER '.year > 1950'
```

이 명령은 벡터 유사도와 필터 표현식에 모두 일치하는 요소만 반환합니다.

## 표현식 구문

표현식은 친숙한 JavaScript 스타일 구문을 지원합니다.

- 산술: `+`, `-`, `*`, `/`, `%`, `**`
- 비교: `==`, `!=`, `>`, `<`, `>=`, `<=`
- 논리: `and`, `or`, `not`(또는 `&&`, `||`, `!`)
- 포함: `in`
- 그룹화: 괄호 `()`

점 표기법을 사용하여 속성 필드에 접근합니다(예: `.year`, `.rating`).

> 최상위 필드만 지원됩니다(예: `.genre`는 되지만 `.movie.genre`는 안 됩니다).

## 지원되는 데이터 타입

- 숫자
- 문자열
- 불리언(1 또는 0으로 변환)
- 배열(`in`용)

필드가 없거나 유효하지 않으면 오류 없이 요소를 건너뜁니다.

## FILTER-EF

`FILTER-EF` 옵션은 필터링된 결과를 충분히 찾기 위해 엔진이 검사하는 후보 노드의 수를 제어합니다. 기본값은 `COUNT * 100`입니다.

```bash
VSIM vset VALUES 3 0 0 0 COUNT 10 FILTER '.year > 2000' FILTER-EF 500
```

- 드물게 일치하는 필터에는 더 큰 값을 사용합니다.
- 요청을 충족하는 데 필요한 만큼 스캔하려면 `FILTER-EF 0`을 사용합니다.
- 고품질 결과를 충분히 찾으면 엔진이 일찍 멈춥니다.

## 예제

```bash
# Filter by year range
VSIM movies VALUES 3 0.5 0.8 0.2 FILTER '.year >= 1980 and .year < 1990'

# Filter by genre and rating
VSIM movies VALUES 3 0.5 0.8 0.2 FILTER '.genre == "action" and .rating > 8.0'

# Use IN with array
VSIM movies VALUES 3 0.5 0.8 0.2 FILTER '.director in ["Spielberg", "Nolan"]'

# Math and logic
VSIM movies VALUES 3 0.5 0.8 0.2 FILTER '(.year - 2000) ** 2 < 100 and .rating / 2 > 4'
```

## 팁

- 속성이 없으면 일치하지 않는 것으로 처리됩니다.
- `FILTER-EF`를 사용하여 재현율과 성능의 균형을 조정합니다.
- 여러 속성을 결합하여 세밀하게 필터링합니다.

## 함께 보기

- [VSIM](https://redis.io/docs/latest/commands/vsim/)
- [VADD](https://redis.io/docs/latest/commands/vadd/)
- [VSETATTR](https://redis.io/docs/latest/commands/vsetattr/)
- [VGETATTR](https://redis.io/docs/latest/commands/vgetattr/)
