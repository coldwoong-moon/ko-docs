<!-- 원문: https://docs.pydantic.dev/2.14/integrations/logfire/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# Pydantic Logfire

프로덕션 `ValidationError` 뒤에 있는 데이터를 찾으세요. Logfire는 실패한 Pydantic 검증을 구조화된 에러와 함께
기록하고 이를 주변 요청 또는 작업 트레이스 안에 유지할 수 있으므로, 무엇이 실패했는지, 입력이 어디에서 왔는지,
같은 문제가 계속 발생하는지 볼 수 있습니다.

## 실패한 검증 기록하기

[무료 Logfire 계정](https://logfire.pydantic.dev/login)과 프로젝트가 필요합니다. 프로젝트 디렉터리에서
SDK를 설치하고 로그인하세요:

```bash
pip install logfire
logfire auth
```

모니터링하려는 모델을 정의하거나 임포트하기 전에 `instrument_pydantic()`을 호출하세요:

```python {test="skip"}
from datetime import date

import logfire

from pydantic import BaseModel

logfire.configure()
logfire.instrument_pydantic(record='failure')  # (1)!


class User(BaseModel):
    name: str
    country_code: str
    dob: date


User(name='Anne', country_code='USA', dob='not-a-date')  # (2)!
```

1. 성공한 검증은 집계 메트릭으로 남습니다. 실패한 검증은 구조화된 에러와 함께 개별 경고 레코드를
   만듭니다.
2. 예제를 실행하고 메시지가 표시되면 Logfire 프로젝트를 선택하거나 만드세요. 유효하지 않은 날짜로 인해
   Logfire의 Live 뷰에 경고 레코드가 표시됩니다.

!!! warning "내보내기 전에 검증 데이터를 검토하세요"
    실패한 검증 레코드에는 Pydantic의 구조화된 에러에 있는 거부된 값이 포함됩니다. Logfire는
    내보내기 전에 [흔한 민감한 값을 제거](https://pydantic.dev/docs/logfire/instrument/scrubbing/)하지만,
    거부된 모든 값을 필드 경로와는 별도로 직렬화된 `errors` 어트리뷰트 안의 `input` 키 아래에
    저장합니다. 그러한 값에 비밀 정보나 개인 데이터가 포함될 수 있다면
    `scrubbing=logfire.ScrubbingOptions(extra_patterns=[r'(?:^input$|"input"\s*:)'])`를
    `logfire.configure()`에 전달하세요. 두 대안 패턴은 스크러버에게 직렬화된 검증 에러를 검사하고
    정확한 키가 `input`인 모든 값을 가리도록 지시하며, 둘 다 모델의 필드 이름을 가리키는 것이
    아닙니다. 또는 `record='metrics'`를 사용하여 개별 실패가 내보내지지 않게 하세요.

![Logfire Live 뷰에 기록된 실패한 Pydantic 검증](../../../pydantic/img/logfire-validation-live-view.png.webp)

경고를 열어 거부된 값, 에러 타입과 필드 경로, 그리고 검증이 실행될 때 활성화되어 있던 요청 또는 작업 트레이스를
살펴보세요. 더 자세한 안내는
[검증 에러 문제 해결하기](../errors/troubleshooting.md)를 참조하세요.

## 얼마나 기록할지 선택하기

`record` 인자는 세부 정보와 데이터 양 사이의 균형을 제어합니다:

| 설정 | 개별 레코드 | 메트릭 |
| --- | --- | --- |
| `failure` | 실패한 검증만 | 모든 검증 |
| `all`(기본값) | 성공하고 실패한 모든 검증 | 모든 검증 |
| `metrics` | 없음 | 모든 검증 |
| `off` | 없음 | 없음 |

성공한 모든 검증에 대해 개별 레코드를 만들지 않고 프로덕션 문제를 해결하려면 `failure`를 사용하세요.
개발 중에 성공한 입력과 검증된 결과도 살펴보고 싶다면 `all`을
사용하세요.

```python {test="skip"}
import logfire

logfire.instrument_pydantic(record='all')
```

모델별 설정, 서드파티 모델 포함, 환경 변수나 `pyproject.toml`을 통한 설정은 전체
[Logfire Pydantic 통합 레퍼런스](https://pydantic.dev/docs/logfire/integrations/pydantic/)를
참조하세요.

## 주변 애플리케이션 트레이스 추가하기

Pydantic은 어떤 값이 실패했는지 알려 줍니다. 그 값이 어디에서 왔고 그 주변에서 무슨 일이 일어났는지 보려면
웹 프레임워크, 데이터베이스 클라이언트, 태스크 큐를 계측하세요. 예를 들어 FastAPI 트레이스는 엔드포인트에 도달한
요청, 실패한 모델 검증, 호출자에게 반환된 응답을 하나의 타임라인에 보여 줄 수
있습니다.

FastAPI, Django, Celery, SQLAlchemy, HTTPX 등에 대해서는
[Logfire 통합](https://pydantic.dev/docs/logfire/integrations/)을 참조하세요.

## 검증된 모델을 명시적으로 로깅하기

Pydantic 모델을 자체 구조화된 로그나 스팬에 첨부할 수도 있습니다. Logfire는 모델의 필드를 보존하므로
이를 살펴보고 쿼리할 수 있습니다:

```python {test="skip"}
from datetime import date

import logfire

from pydantic import BaseModel

logfire.configure()


class User(BaseModel):
    name: str
    country_code: str
    dob: date


user = User(name='Anne', country_code='USA', dob='2000-01-01')
logfire.info('user processed: {user!r}', user=user)
```

## 문제 해결

* **검증 레코드가 나타나지 않는 경우:** `logfire.configure()`가 실행되는지, 그리고 모델 클래스가 정의되거나
  임포트되기 전에 `instrument_pydantic()`이 실행되는지 확인하세요.
* **성공한 검증이 나타나지 않는 경우:** `record='failure'`는 성공한 검증을 메트릭으로만 유지합니다. 성공할 때마다
  개별 스팬이 필요하다면 `record='all'`을 사용하세요.
* **성공한 검증도 살펴봐야 하는 경우:** `record='all'`을 사용하세요. 이는 모든 검증에 대해 개별 스팬을
  만들므로, 프로덕션에서 사용하기 전에 데이터 양과 개인 정보 보호에 미치는 영향을
  검토하세요.
