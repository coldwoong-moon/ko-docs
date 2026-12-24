<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/how-to-prompts/using-the-playground | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 플레이그라운드 사용하기

플레이그라운드는 모델에 대해 프롬프트와 결정을 실행합니다. 최대 네 개의 작업을 나란히 비교하고, 데이터셋에 대해 실험으로 실행하고, 평가자를 테스트합니다.

## 프롬프트 실행하기

1. 제공자와 API 키를 설정합니다. [AI 제공자 설정하기](configure-ai-providers.md)를 참고하세요.
2. 작업의 모델 메뉴에서 모델을 선택합니다. 메뉴에 없는 모델을 사용하려면 이름을 입력합니다(예: `docs-assistant-ft`). 그런 다음 **Use "docs-assistant-ft" as a custom model**과 제공자를 선택합니다.
3. 메시지를 작성합니다. `{{name}}`으로 변수를 추가합니다(예: `{{question}}`).
4. **Inputs**에 각 변수의 값을 입력합니다.
5. **Run**을 선택하거나 Cmd+Enter(Windows와 Linux에서는 Ctrl+Enter)를 누릅니다. 출력이 **Output**으로 스트리밍됩니다.

예를 들어 `docs-assistant` 프롬프트의 사용자 메시지에는 검색된 문서를 위한 `context`와 사용자의 질문을 위한 `question`이라는 두 변수가 있습니다.

```text
Documentation excerpts:
{{context}}

Question: {{question}}
```

| 템플릿 형식 | 변수 |
| --- | --- |
| **Mustache** | `{{question}}` |
| **F-String** | `{question}` |
| **None** | 변수가 없습니다. Phoenix는 작성한 텍스트를 그대로 보냅니다. |

저장된 프롬프트를 불러오려면 작업 메뉴에서 선택합니다. 그런 다음 옆에 있는 메뉴에서 버전이나 태그를 선택합니다. 템플릿은 유지하되 저장된 프롬프트와의 연결을 끊으려면 버전 메뉴 옆의 **×**를 선택하세요. 프롬프트를 저장하려면 [프롬프트 만들기](create-a-prompt.md)를 참고하세요. 결정은 [결정 만들기](create-a-decision.md)를 참고하세요.

## 모델 설정

모델 옆의 설정 버튼으로 **Temperature**, **Max Tokens** 같은 호출 매개변수를 설정합니다.

- **Save as Default**는 설정을 이 브라우저에서 해당 제공자의 기본값으로 유지합니다.
- OpenAI와 Azure OpenAI의 경우 **API Type**으로 **Chat Completions** API 또는 **Responses** API를 선택합니다.
- 추론 모델의 경우 설정에 **Reasoning Effort**(OpenAI), **Thinking**과 **Effort**(Anthropic), **Thinking Budget**과 **Thinking Level**(Google)이 포함됩니다.

페이지 위쪽의 설정 버튼은 모든 작업에 대해 다음 옵션을 설정합니다.

| 설정 | 설명 | 기본값 |
| --- | --- | --- |
| **Repetitions** | 각 작업이 실행되는 횟수(1~30). | 1 |
| **Concurrency** | 데이터셋 실행에서 동시에 실행되는 예제의 수(1~100). | 10 |
| **Streaming** | 모델이 생성하는 대로 출력을 표시합니다. 결정은 스트리밍되지 않습니다. | 켜짐 |
| **AWS Bedrock Model Prefix** | AWS Bedrock 모델의 교차 리전 추론 접두사. | `us` |

## 작업 공간과 레이아웃

각 프롬프트, 결정, 평가자는 플레이그라운드 작업 공간에서 닫을 수 있는 탭으로 열리며, **Inputs**, **Output**, **Experiment** 도구 패널이 함께 표시됩니다.

- **레이아웃 프리셋**: 헤더의 레이아웃 메뉴를 사용해 **Side by Side**, **Compare**, **Stacked**, **Focus** 사이를 전환하거나, 패널로 이동하거나, 레이아웃을 초기화합니다. 수동 모드와 데이터셋 모드는 레이아웃을 따로 기억합니다.
- **드래그, 분할, 복제**: 탭을 드래그해 순서를 바꾸거나, 분할하거나, 가장자리에 고정합니다. 작업 탭을 드래그하는 동안 Option(Windows와 Linux에서는 Ctrl)을 누르고 있으면 새 분할로 복제되고, 포커스된 탭에서 `Ctrl+M`을 누르면 키보드로 옮길 수 있습니다.
- **접기, 띄우기, 최대화, 닫기**: 패널의 도구 모음을 사용해 떠 있는 창으로 분리하거나(다시 고정할 수도 있음), 레일로 접거나, 최대화합니다. **Inputs**, **Output**, **Experiment**를 닫으면 헤더에 한 번의 클릭으로 복원하는 버튼(예: **+ Output**)이 추가됩니다.
- **통합 Output**: 창을 재배치하거나 접어도 **Output**은 마운트된 상태로 유지되므로 활성 스트림이 중단 없이 계속되며, 여러 프롬프트를 비교할 때 **All** 작업과 **Active** 작업 사이를 전환합니다.
- **새 창 실행기**: 편집기 탭 표시줄의 **+**(또는 레이아웃 메뉴의 **New pane**)를 선택해 프롬프트, 결정, 평가자를 만들거나, 작업 A를 복제하거나, 저장된 아티팩트를 해당 창에서 직접 엽니다.

[동영상: Option을 누른 채 프롬프트 탭을 분할로 드래그하고, 둘 다 통합 Output 창에서 실행하고, 레이아웃 프리셋을 전환하고, 도구 패널을 닫았다가 복원하는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/prompt-engineering/how-to-prompts/playground-workspace-2026-12.mp4)

*Option을 누른 채 탭을 분할로 드래그해 작업을 복제하고, 두 변형을 통합 Output 창에서 실행하고, 레이아웃 프리셋을 전환하고, 도구 패널을 닫거나 복원합니다.*

## 프롬프트 비교하기

**Add task**는 저장된 프롬프트나 결정, **New prompt** 또는 **New decision**을 추가합니다. 작업의 헤더에서 **Duplicate this task**를 선택하거나, 작업 탭을 드래그하는 동안 Option(Windows와 Linux에서는 Ctrl)을 누르거나, **New pane** 실행기에서 **Duplicate A**를 선택할 수도 있습니다. 작업을 나란히 보려면 **Compare** 레이아웃 프리셋을 사용하세요. 작업에는 A부터 D까지 레이블이 붙습니다. 각 작업에는 자체 템플릿, 모델, 설정이 있으며 모든 작업은 같은 입력으로 실행됩니다.

프롬프트와 결정은 한 페이지에 함께 있을 수 있습니다. 평가자는 다른 평가자와만 함께 실행됩니다. 작업이 하나만 열려 있을 때 실행기에서 다른 모드를 선택하면 대체하기 전에 확인을 요청합니다. 작업이 둘 이상 열려 있으면 다른 작업을 제거해야 전환할 수 있습니다.

## 데이터셋에 대해 실행하기

**Inputs**의 **Test over a dataset**은 데이터셋 또는 선택한 분할의 각 예제에 각 작업을 실행합니다. Phoenix는 각 작업의 실행을 데이터셋에 대한 실험으로 기록합니다. **View Experiment**는 실험을 엽니다.

| 도구 모음 항목 | 설명 |
| --- | --- |
| **Record** | 켜짐: Phoenix가 실험을 보관합니다. 꺼짐: 실험이 임시이며 Phoenix가 24시간 뒤에 삭제합니다. |
| **Evaluators** | 각 출력을 평가하는 [데이터셋 평가자](../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md). |
| **Edit** | 예제를 편집, 추가, 제거한 다음 데이터셋의 새 버전으로 저장합니다. 저장하거나 취소할 때까지 **Run**은 대기합니다. |
| **Columns** | 예제의 입력, 참조 출력, 메타데이터를 표시하거나 숨깁니다. |
| 설정 버튼 | [데이터셋 설정](#dataset-settings)을 엽니다. |

행의 시작 부분에 있는 재생 버튼은 해당 예제에만 각 작업을 실행합니다. Phoenix는 이를 실험으로 기록하지 않습니다.

셀의 확장 버튼은 작업 A를 다른 작업 옆에 두고 실행의 세부 정보를 엽니다. 작업이 셋 이상이면 **Compare with**로 다른 작업을 선택합니다.

이 예제에서 작업 A는 `production` 태그가 있는 `docs-assistant` 프롬프트의 버전이고 작업 B는 최신 버전입니다. 데이터셋은 `docs-assistant-qa`이며 평가자는 `correctness`와 `faithfulness`입니다.

![docs-assistant-qa 예제 하나의 실행 세부 정보. 작업 A의 답변은 정확하지만 충실하지 않고, 작업 B의 답변은 정확하고 충실합니다](../../../../phoenix/img/s_images_phoenix-docs-images_prompt-engineering_how-to-prompts_playground-run-details.webp)

### 데이터셋 설정

Phoenix는 이 브라우저에서 데이터셋마다 **Name**, **Description**, **Template variables path**, **Appended dataset messages path**를 유지합니다.

| 설정 | 설명 | 기본값 |
| --- | --- | --- |
| **Name** | 다음 실험의 이름. | `playground-experiment` 뒤에 저장된 프롬프트는 `prompt:<prompt name>`, 결정은 `decision:<model>`, 평가자는 `evaluator:<evaluator name>`이 붙습니다. |
| **Description** | 다음 실험의 설명. | 비어 있음 |
| **Template variables path** | 변수가 읽는 객체: **Example root**, `input`, `reference`, `metadata` 또는 입력하는 경로. `input`이면 `{{question}}`은 `input.question`을 읽습니다. **Example root**이면 `{{input.question}}`이나 `{{reference.answer}}`로 작성하세요. | `input`. 평가자는 **Example root**. |
| **Appended dataset messages path** | 예제 입력에서 메시지 목록을 가리키는 경로. Phoenix는 프롬프트의 메시지 뒤에 이 메시지를 추가합니다. | 꺼짐 |
| **Hide expected annotations in metadata cells** | 표에서 예제 메타데이터의 `annotations` 키를 숨깁니다. | 켜짐 |

![플레이그라운드의 데이터셋 설정. 다음 실험의 이름과 설명, 템플릿 변수 경로 input, 추가할 메시지 경로, 예상 주석을 숨기는 옵션이 있습니다](../../../../phoenix/img/ges_phoenix-docs-images_prompt-engineering_how-to-prompts_playground-dataset-settings.webp)

### 대화 기록 추가하기

**Appended dataset messages path**를 사용하면 프롬프트 뒤에 각 예제의 대화를 재생할 수 있습니다. 메시지는 OpenAI 채팅 형식을 사용합니다. 역할은 `system`, `user`, `assistant`, 그리고 `tool_call_id`가 있는 `tool`입니다.

다음 예제 입력에서는 경로를 `messages`로 설정합니다.

```json
{
  "messages": [
    {"role": "user", "content": "How do I rotate an API key?"},
    {"role": "assistant", "content": "Open Settings › API keys, select the key, and choose Rotate. The old key keeps working for 24 hours."},
    {"role": "user", "content": "Can I make the old key stop working sooner?"}
  ]
}
```

## 평가자 비교하기

플레이그라운드는 데이터셋에서 LLM 평가자와 코드 평가자를 테스트하고 최대 네 개를 비교합니다. 평가자는 각 예제의 `input`, `output`, `metadata`를 읽습니다. 여기서 `output`은 데이터셋 예제의 출력입니다. `reference`는 없습니다.

작업 메뉴의 **Evaluators**는 저장된 평가자, **New LLM evaluator** 또는 **New code evaluator**를 엽니다. 평가자 표에 있는 평가자의 **Playground** 버튼도 여기에서 평가자를 엽니다. 평가자에는 **Prompt** 또는 **Code**, **Input mapping**, **Output** 탭이 있습니다. 코드 평가자에는 [샌드박스](../../settings/sandboxes.md)가 필요합니다. **Add evaluator**는 평가자를 추가합니다. 데이터셋에 대해 실행하면 각 평가자가 자체 실험으로 실행됩니다.

예상하는 출력을 기록하려면 각 결과를 표시하세요. 좋아요는 결과를 예제의 예상 출력으로 저장합니다. 싫어요는 예상 레이블이나 점수를 입력하는 양식을 엽니다.

**Save**는 평가자를 저장합니다. 대화 상자에 결과가 표시됩니다. 새 평가자는 데이터셋에 추가되고, 데이터셋에 있는 평가자는 업데이트됩니다. **Save as new**는 불러온 평가자를 그대로 두고 `<name>_copy`라는 이름의 복사본을 저장합니다.

각 평가자의 헤더에는 예상 출력이 있는 예제의 수와 이와 일치하는 결과의 수가 표시됩니다. 예제가 1,000개를 넘는 데이터셋에서는 처음 1,000개만 계산하고 별표를 표시합니다.

Phoenix는 예상 출력을 예제 메타데이터의 `annotations` 키 아래에 데이터셋의 새 버전으로 저장합니다. 이름이 같은 평가자는 예상 출력을 공유합니다. Phoenix는 평가자의 이름으로 저장된 예상 출력을 그 평가자에게 숨깁니다.

## 플레이그라운드 트레이스

| 실행 | Phoenix가 기록하는 위치 |
| --- | --- |
| 데이터셋 없이 | `playground` 프로젝트의 트레이스. |
| 데이터셋에 대해 | 실행마다 트레이스가 있는 데이터셋에 대한 실험. |

## 다음 단계

- [pytest로 CI에서 평가하기](../../evaluation/integrations/pytest.md): 평가를 테스트로 실행해 회귀가 CI 작업을 실패시키게 합니다.
- [AI 제공자 설정하기](configure-ai-providers.md): Phoenix에 모델 제공자의 자격 증명을 제공합니다.
