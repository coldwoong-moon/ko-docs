<!-- 원문: https://docs.pydantic.dev/2.14/errors/troubleshooting/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# Logfire로 검증 에러 문제 해결하기

[`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)가 발생하면 메시지는 *무엇이* 잘못되었는지, 즉 어떤 필드에서,
어떤 규칙이, 어떤 값 때문에 위반되었는지 알려 줍니다. 프로덕션에서 어려운 부분은 보통 메시지가 보여 줄 수
*없는* 모든 것입니다. 그 데이터가 어디에서 왔는지, 얼마나 자주 발생하는지, 그때 애플리케이션이 다른 무엇을 하고
있었는지 같은 것입니다. 로그를 읽을 때쯤이면 실패한 페이로드는 이미 사라진 경우가 많습니다.

## 프로덕션 실패 기록하기

[무료 Logfire 계정](https://logfire.pydantic.dev/login)과 프로젝트가 필요합니다. 프로젝트 디렉터리에서
SDK를 설치하고 로그인하세요:

```bash
pip install logfire
logfire auth
```

그런 다음 모니터링하려는 모델을 정의하거나 임포트하기 전에 애플리케이션을 계측하세요:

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

1. `record='failure'`는 모든 검증에 대한 메트릭을 계속 수집하면서, 검증이 실패할 때만 개별 경고 레코드를
   만듭니다.
2. 예제를 실행하고 메시지가 표시되면 Logfire 프로젝트를 선택하거나 만드세요. 유효하지 않은 날짜로 인해
   Logfire의 Live 뷰에 경고가 표시됩니다.

계측이 완료되면 실패한 각 검증이 다음 내용과 함께 기록되어 Live 뷰에 표시됩니다:

* **거부된 값**: Pydantic의 구조화된 에러에 포함된 값으로, 렌더링된 예외 문자열을 구문 분석하지 않고도
  무엇이 실패했는지 살펴볼 수 있습니다.
* **컨텍스트**: 주변 요청, 태스크, 트레이스에 연결된 경고로, 잘못된 데이터를 원본까지
  추적할 수 있습니다.
* **쿼리 가능한 기록**: 모든 실패가 저장되므로 "어떤 필드가 가장 자주 실패하는가?" 또는
  "지난 배포 이후 이 에러가 급증했는가?" 같은 질문을 SQL로 할 수 있습니다.
* **추가 로깅 코드 불필요**: `logfire.instrument_pydantic()` 호출 한 번으로 모든 모델을 다루므로,
  각 검증 시도를 `try`/`except`로 감싸지 않아도 됩니다.

거부된 값이 어디에서 왔는지 보려면, 모델에 데이터를 공급하는 애플리케이션 부분도 계측하세요.
Logfire의 [프레임워크 및 라이브러리 통합](https://pydantic.dev/docs/logfire/integrations/)은
실패한 검증 레코드를 활성 요청, 태스크, 작업 트레이스 안에 넣습니다. 그러면 별도의 로그에서 경로를 재구성하는 대신
호출자, 모델 검증, 데이터베이스 작업, 응답에 걸쳐 같은 트레이스를 따라갈 수
있습니다.

!!! warning "내보내기 전에 검증 데이터를 검토하세요"
    실패한 검증 레코드에는 Pydantic의 구조화된 에러에 있는 거부된 값이 포함됩니다. Logfire SDK는
    내보내기 전에 [흔한 민감한 값을 제거](https://pydantic.dev/docs/logfire/instrument/scrubbing/)하지만,
    Logfire는 거부된 모든 값을 필드 경로와는 별도로 직렬화된 `errors` 어트리뷰트 안의 `input` 키 아래에
    저장합니다. 그러한 값에 비밀 정보나 개인 데이터가 포함될 수 있다면
    `scrubbing=logfire.ScrubbingOptions(extra_patterns=[r'(?:^input$|"input"\s*:)'])`를
    `logfire.configure()`에 전달하세요. 두 대안 패턴은 스크러버에게 직렬화된 검증 에러를 검사하고
    정확한 키가 `input`인 모든 값을 가리도록 지시하며, 둘 다 모델의 필드 이름을 가리키는 것이
    아닙니다. 또는 `record='metrics'`를 사용하여 개별 실패가 내보내지지 않게 하세요.

![Logfire Live 뷰에 기록된 실패한 Pydantic 검증](../../../pydantic/img/logfire-validation-live-view.png.webp)

## 구조화된 에러 읽기

평이한 언어의 설명 외에도, 실패한 각 검증 레코드는 원시 구조화된
[`errors()`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError.errors) 리스트를 보여 줍니다. 여기에는 필드 경로(`loc`), 기계가 읽을 수 있는
`type`, 그리고 해당 에러에 포함된 문제의 값이 있습니다. 렌더링된 메시지 문자열을 직접 구문 분석하지 않고도
어떤 필드가 어떤 값으로 실패했는지 볼 수 있습니다.

![레코드에 구조화된 에러가 포착된 Logfire Live 뷰의 Pydantic 검증 실패](../../../pydantic/img/logfire-validation-error-trace.png.webp)

## 실패가 반복되는지 확인하기

단일 레코드는 하나의 실패에 대해 알려 줍니다. `record='failure'`가 수집한 메트릭은 성공한 입력을 매번
저장하지 않고도 검증 실패가 증가하고 있는지 보여 줍니다. `schema_name`으로 Live 뷰를 필터링하거나
구조화된 `errors` 필드를 쿼리하여 가장 자주 실패하는 모델, 필드, 에러 타입을
찾으세요.

어떤 실패가 중요한지 알고 나면 계속 지켜볼 필요가 없습니다. Logfire
[알림](https://pydantic.dev/docs/logfire/observe/alerts/)은 일정에 따라 SQL 쿼리를 실행하고 일치하는 것이 있으면
(예를 들어 Slack으로) 알려 줍니다. "이 모델의 검증 실패가 임계값을 넘었다" 같은 규칙을 두면
다음번 발생 시 사용자가 보고하는 대신 여러분에게 직접 알려집니다.

## Logfire가 에러를 설명하게 하기

Logfire는 구조화된 에러를 읽고 실패한 검증 스팬을 평이한 언어로 설명할 수 있습니다. 각 필드에 대해
무엇이 예상되었고 무엇을 받았는지 알려 주며, 여기에는 여러분의
[사용자 정의 검증기](../concepts/validators.md#raising-validation-errors)의 메시지도 포함됩니다. 이 조기 액세스 기능을 사용하려면
현재 Logfire에서 **Pydantic validation suggestions**를 활성화하고 `record='all'`을 사용해야 하며,
그러면 실패가 경고 레코드가 아니라 검증 스팬으로 포착됩니다. 모든 [에러 코드](validation_errors.md)를
외우지 않고도 해결책에 도달할 수 있습니다.

<figure markdown="span">
  ![Pydantic 검증 에러를 설명하는 Logfire](../../../pydantic/img/logfire-validation-error-explained.png.webp){ width="500" }
</figure>

AI 코딩 에이전트로 디버깅한다면, [Logfire MCP 서버](https://pydantic.dev/docs/logfire/guides/mcp-server/)를 통해
에이전트가 구조화된 에러와 주변 트레이스를 포함한 텔레메트리를 직접 쿼리할 수 있으므로,
추측하는 대신 실제 데이터를 조사할 수 있습니다.

## 다음 단계

* [Pydantic Logfire 통합](../integrations/logfire.md): 무엇을 기록할지 선택하고 주변 애플리케이션
  트레이스를 추가합니다.
* [스크러빙](https://pydantic.dev/docs/logfire/instrument/scrubbing/): 내보내기 전에 민감한
  검증 데이터를 검토하고 가립니다.
* [알림](https://pydantic.dev/docs/logfire/observe/alerts/): 실패가 임계값을 넘으면 알림을
  받습니다.

접할 수 있는 개별 에러 타입에 대한 레퍼런스는
[검증 에러](validation_errors.md)와 [사용 에러](usage_errors.md)를 참조하세요.
