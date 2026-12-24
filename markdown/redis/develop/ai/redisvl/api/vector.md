<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/vector/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Vector

RedisVL의 Vector 클래스는 수치 벡터, 데이터 타입, 대응하는 인덱스 필드 이름, 선택적 중요도 가중치를 캡슐화하는 컨테이너입니다. MultiVectorQuery 클래스를 사용하여 다중 벡터 쿼리를 생성할 때 사용합니다.

## Vector

### `class Vector(*, vector, field_name, dtype='float32', weight=1.0, max_distance=2.0)`

다중 벡터 쿼리를 수행하는 데 필요한 인수를 담은 간단한 객체입니다.

인수:
vector: 부동소수점 리스트 또는 바이트로 된 벡터 값
field_name: 검색할 벡터 필드의 이름
dtype: 벡터의 데이터 타입(기본값: "float32")
weight: 결합된 점수에서 이 벡터의 가중치(기본값: 1.0)
max_distance: 벡터 범위 검색의 최대 거리(기본값: 2.0, 범위: [0.0, 2.0])

키워드 인수의 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **vector** (*list* *[* *float* *]*  *|* *bytes*)
    - **field_name** (*str*)
    - **dtype** (*str*)
    - **weight** (*float*)
    - **max_distance** (*float*)

#### `validate_vector()`

전달된 벡터가 float 배열이면 바이트 문자열로 변환합니다.

- **반환 타입:**
    *Self*

#### `model_config: ClassVar[ConfigDict] = {'validate_assignment': True}`

모델의 구성입니다. [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.
