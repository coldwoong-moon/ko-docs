<!-- 원문: https://arize.com/docs/phoenix/evaluation/server-evals/overview | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 서버 평가자

서버 평가자는 Phoenix에서 만들고 Phoenix가 실행하는 평가자입니다. 프로젝트나 데이터셋에 연결합니다.

| 평가자 | 연결 대상 | 실행 대상 |
| --- | --- | --- |
| [프로젝트 평가자](../project-evaluators/overview.md) | 프로젝트 | 프로젝트의 새 스팬, 트레이스, 세션. |
| [데이터셋 평가자](../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md) | 데이터셋 | 플레이그라운드에서 실행한, 해당 데이터셋에 대한 실험. |

자체 코드에서 평가를 실행하려면 [SDK 평가자](../how-to-evals.md)를 사용하세요.

## 평가자 유형

| 유형 | 설명 |
| --- | --- |
| [LLM 평가자](llm-evaluators.md) | 직접 작성하거나 템플릿에서 가져온 프롬프트에 모델이 답합니다. |
| [코드 평가자](code-evaluators.md) | 샌드박스에서 실행되는 Python 또는 TypeScript 코드입니다. |
| [결정 평가자](../../prompt-engineering/how-to-prompts/create-a-decision.md) | 결정 모델이 정해진 답변 집합에서 하나를 고릅니다. |

데이터셋 평가자는 정확한 일치, 정규식 같은 내장 코드 평가자도 사용할 수 있습니다.

## 요구 사항

- LLM 평가자와 결정 평가자에는 Phoenix에 저장되었거나 서버에 설정된 API 키가 있는 모델 제공자가 필요합니다. [AI 제공자 설정하기](../../prompt-engineering/how-to-prompts/configure-ai-providers.md)와 [비밀](../../settings/secrets.md)을 참고하세요.
- 코드 평가자에는 [샌드박스](../../settings/sandboxes.md)가 필요합니다.

## 입력 매핑

입력 매핑은 평가자의 입력을 데이터의 필드에 연결합니다. [입력 매핑](input-mapping.md)을 참고하세요.

## 다음 단계

- [프로젝트 평가자](../project-evaluators/overview.md): 프로젝트에 도착하는 새 스팬, 트레이스, 세션을 평가합니다.
- [LLM 평가자](llm-evaluators.md): 직접 작성한 프롬프트에 모델이 답하고 레이블을 고릅니다.
