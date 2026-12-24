<!-- 원문: https://docs.pydantic.dev/2.14/version-policy/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

먼저, Pydantic V1에서 V2로의 전환이 일부 사용자에게 고통스러웠고 앞으로도 그럴 것임을 인정합니다.
이러한 고통에 대해 죄송하게 생각합니다 :pray:. 이는 V1의 설계 실수를 바로잡기 위한 불행하지만 필요한 단계였습니다.

**이 정도 규모의 호환성을 깨는 변경은 다시 없을 것입니다!**

## Pydantic V1

V1의 활발한 개발은 이미 중단되었지만, Pydantic V3가 릴리스될 때까지 V1에서 중요한 버그와
보안 취약점은 수정됩니다.

## Pydantic V2

V2의 마이너 릴리스에서는 의도적으로 호환성을 깨는 변경을 하지 않습니다.

사용 중단으로 표시된 기능은 다음 메이저 V3 릴리스까지 제거되지 않습니다.

물론 겉보기에 안전한 일부 변경과 버그 수정이 불가피하게 일부 사용자의 코드를 깨뜨릴 수 있습니다 &mdash; 빠질 수 없는 [xkcd](https://xkcd.com/1172/) 링크입니다.

다음 변경 사항은 호환성을 깨는 변경으로 간주되지 **않으며**, 마이너 릴리스에서 발생할 수 있습니다:

* 기존 코드가 깨질 수 있는 버그 수정. 단, 그 코드가 문서화되지 않은 기능/구성에 의존하고 있었던 경우에 한합니다.
* JSON 스키마 [참조](https://json-schema.org/understanding-json-schema/structuring#dollarref) 형식의 변경.
* [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError) 예외의 `msg`, `ctx`, `loc` 필드의 변경. `type`은 변경되지 않습니다 &mdash; 에러 메시지를 프로그래밍 방식으로 구문 분석한다면 `type`을 사용해야 합니다.
* [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError) 예외에 새로운 키 추가 &mdash; 예를 들어 새로운 JSON 파서로 마이그레이션하면 JSON을 검증할 때 에러에 `line_number`와 `column_number`를 추가할 예정입니다.
* 새로운 [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError) 에러 추가.
* 공개 클래스를 포함하여 `__repr__`의 동작 방식 변경.
* [코어 스키마](internals/architecture.md#communicating-between-pydantic-and-pydantic-core-the-core-schema)의 내용(보통 다음을 통해 사용할 수 있음:
<!-- https://github.com/DavidAnson/markdownlint/issues/1472 -->
<!-- markdownlint-disable-next-line strong-style -->
  Pydantic 모델의 [`__pydantic_core_schema__`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.__pydantic_core_schema__) 어트리뷰트와 [타입 어댑터](concepts/type_adapter.md)의 `core_schema`)은
  릴리스 사이에 변경될 수 있습니다(이는 Pydantic이 검증과 직렬화를 실행하는 방법을 계획하는 데 사용하는 저수준 형식입니다).

모든 경우에 우리는 변동을 최소화하는 것을 목표로 하며, 사용자를 위한 Pydantic의 품질 향상으로 정당화될 때만 변경합니다.

## Pydantic V3와 그 이후

V3 릴리스에서 수반되는 호환성을 깨는 변경은 신중하게 도입될 것입니다. 여기에는 동작 변경 없이는 V2에서 해결할 수 없는 버그 수정
(예: [MRO를 따르지 않는 설정 수정](https://github.com/pydantic/pydantic/issues/9992))이나, 기존 기능을 제거하지 않거나 적절한 대안을
제공하지 않는 변경이 포함됩니다.

V3에서는 `pydantic-core`가 Pydantic의 내부 하위 모듈로 병합될 것으로 예상되며, 이는 더 이상 독립 라이브러리로 게시되지 않는다는 의미입니다.

## 태그 지정 규칙

Pydantic은 Git 태그를 사용하여 PyPI에 게시된 모든 버전(알파 및 베타 릴리스 포함)을 식별하며, 태그에는 `v` 문자가 접두사로 붙습니다. v2.13부터 `pydantic-core`는
`pydantic` 저장소 안의 워크스페이스 멤버로 병합되었으며, 이후의 `pydantic-core` 릴리스에는 `core-vx.y.z`와 같은 태그가 지정됩니다.

## 실험적 기능 {#experimental-features}

Pydantic에서 우리는 빠르게 움직이고 혁신하는 것을 좋아합니다! 이를 위해 마이너 릴리스에서 실험적 기능을 도입할 수 있습니다.

!!! abstract "사용법 문서"
    현재의 실험적 기능에 대해 자세히 알아보려면 [실험적 기능 문서](concepts/experimental.md)를 참조하세요.

실험적 기능은 활발히 진행 중인 작업이라는 점을 유념하세요. 이러한 기능이 성공적이면 결국 Pydantic의 일부가 됩니다. 성공적이지 않으면 별다른 예고 없이 제거됩니다. 실험 단계에 있는 동안에는 기능의 API와 동작이 안정적이지 않을 수 있으며, 기능에 대한 변경이 하위 호환되지 않을 가능성이 매우 높습니다.

### 명명 규칙

기능이 실험적임을 나타내기 위해 다음 명명 규칙 중 하나를 사용합니다:

1. 기능이 [`experimental`](https://docs.pydantic.dev/2.14/api/experimental/) 모듈에 있습니다. 이 경우 다음과 같이 기능에 접근할 수 있습니다:

    ```python {test="skip" lint="skip"}
    from pydantic.experimental import feature_name
    ```

2. 기능이 메인 모듈에 있지만 `experimental_` 접두사가 붙습니다. 이 경우는 메인 `pydantic` 모듈에 이미 있는 기존 데이터 구조에 새 필드, 인자, 메서드를 추가할 때 발생합니다.

이러한 명명 규칙을 가진 새 기능은 변경되거나 제거될 수 있으며, Pydantic의 영구적인 일부로 만들기 전에 피드백과 제안을 구하고 있습니다. 자세한 내용은 [피드백 섹션](concepts/experimental.md#feedback)을 참조하세요.

### 실험적 기능의 수명 주기

1. [`experimental`](https://docs.pydantic.dev/2.14/api/experimental/) 모듈이나 `experimental_` 접두사로 새 기능이 추가됩니다.
2. 패치/마이너 릴리스 동안 동작이 자주 수정되며, API/동작이 변경될 수 있습니다.
3. 기능이 성공적이면 다음 단계에 따라 Pydantic으로 승격합니다:

    a. [`experimental`](https://docs.pydantic.dev/2.14/api/experimental/) 모듈에 있었다면 기능이 Pydantic의 메인 모듈로 복제됩니다. 원래의 실험적 기능은 여전히 [`experimental`](https://docs.pydantic.dev/2.14/api/experimental/) 모듈에 남아 있지만, 사용하면 경고가 표시됩니다. 기능이 이미 메인 Pydantic 모듈에 있었다면 `experimental_` 접두사가 없는 복사본을 만들어, 기능이 공식 이름과 실험적 이름 모두로 존재하게 합니다. 실험적 버전에는 사용 중단 경고가 붙습니다.

    b. 어느 시점에 실험적 기능의 코드가 제거되지만, 적절한 안내가 담긴 에러 메시지를 제공하는 기능의 스텁은 여전히 남아 있습니다.

    c. 마지막 단계로, 기능의 실험적 버전이 코드베이스에서 완전히 제거됩니다.

기능이 성공적이지 않거나 인기가 없으면 별다른 예고 없이 제거됩니다. 사용 중단된 기능이 있던 위치에는 에러 메시지를 담은 스텁이 남습니다.

새로운 실험적 기능 패턴의 수명 주기와 명명 규칙에 영감을 준 [streamlit](https://docs.streamlit.io/develop/quick-reference/prerelease)에 감사드립니다.

## Python 버전 지원

Pydantic은 다음 조건이 충족되면 해당 Python 버전에 대한 지원을 중단합니다:

* Python 버전이 [예상 지원 종료 시점](https://devguide.python.org/versions/)에 도달했습니다.
* 가장 최근 마이너 릴리스 다운로드의 5% 미만이 해당 버전을 사용합니다.
