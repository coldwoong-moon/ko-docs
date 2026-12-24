<!-- 원문: https://hypothesis.readthedocs.io/en/latest/hypofuzz/database.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# HypoFuzz 데이터베이스

HypoFuzz 데이터베이스는 입력의 커버링 코퍼스, 발견된 모든 실패, 시간에 따라 발견된 동작의 진행 상황을 비롯해 퍼징에 필요한 모든 영속적인 정보를 저장합니다.

HypoFuzz 데이터베이스는 표준 [Hypothesis 데이터베이스](../reference/api.md#database)입니다.

## HypoFuzz가 사용할 데이터베이스 설정하기

HypoFuzz는 다음과 같이 사용할 데이터베이스를 결정합니다.

- pytest 테스트 수집 단계를 실행합니다.
- 그런 다음 현재 [`설정 프로필`](../reference/api.md#hypothesis.settings "hypothesis.settings")의 [`.database`](../reference/api.md#hypothesis.settings.database "hypothesis.settings.database") 어트리뷰트를 사용합니다.

HypoFuzz가 사용할 데이터베이스를 설정하려면 원하는 데이터베이스를 지정한 Hypothesis 설정 프로필을 등록하고 로드하세요. 예를 들어 HypoFuzz가 redis 데이터베이스를 사용하게 하려면 pytest가 테스트를 수집하는 동안 로드되는 아무 모듈에나 다음 코드를 넣습니다.

```python
from hypothesis import settings

# pip install hypothesis[redis]
from hypothesis.extra.redis import RedisExampleDatabase

db = RedisExampleDatabase(redis=...)
settings.register_profile("custom_db", database=db)
settings.load_profile("custom_db")
```

실제로 이 코드는 대개 테스트 모듈의 `__init__.py` 파일(예: `tests/__init__.py`)에 둡니다. pytest를 사용한다면 `conftest.py` 파일(예: `tests/conftest.py`)도 이 코드를 두는 표준적인 위치입니다.

## HypoFuzz가 데이터베이스를 사용하는 방법

HypoFuzz는 대시보드(`--dashboard-only`)와 퍼즈 워커(`--no-dashboard`)라는 두 구성 요소로 나뉩니다. 대시보드 프로세스에는 데이터베이스의 읽기 뷰가 필요하고, 퍼즈 워커에는 읽기 및 쓰기 뷰가 필요합니다.

대시보드와 퍼즈 워커는 같은 데이터베이스를 사용해야 합니다. 그렇지 않으면 대시보드가 퍼즈 워커의 진행 상황이나 실패를 보여 줄 수 없습니다. 퍼즈 워커를 대시보드와 별도로 실행한다면 양쪽이 같은 데이터베이스를 읽고 쓰는지 확인하세요(예를 들어 환경 변수 때문에 대시보드와 퍼즈 워커에 서로 다른 데이터베이스가 선택되지 않는지 확인하세요).

HypoFuzz는 실패를 찾으면 Hypothesis 데이터베이스의 표준 위치에 기록합니다. 그래서 HypoFuzz 없이 테스트를 실행하더라도 Hypothesis가 그 실패를 재생할 수 있습니다. 따라서 어디서 어떻게 실행하든 퍼저가 Hypothesis와 *같은* 데이터베이스를 사용하는 것이 매우 중요합니다.

## 데이터베이스 직접 작성하기

HypoFuzz는 표준 Hypothesis 데이터베이스를 사용하므로 직접 작성할 수도 있습니다. 예를 들어 모든 워커가 접근할 수 있는 곳에 코퍼스를 저장할 수 있습니다. [사용자 정의 Hypothesis 데이터베이스 작성하기](../how-to/custom-database.md)를 참고한 다음, 위와 같이 설정 프로필로 HypoFuzz가 이를 사용하도록 설정하세요.
