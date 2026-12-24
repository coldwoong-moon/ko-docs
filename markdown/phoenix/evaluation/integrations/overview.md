<!-- 원문: https://arize.com/docs/phoenix/evaluation/integrations/overview | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# CI에서 평가하기

코드가 변경될 때마다 LLM 애플리케이션이나 에이전트를 평가하기 위한 pytest, Vitest와 Jest, Harbor, SDK 실험을 비교합니다.

지속적 통합(CI)은 코드가 변경될 때마다 평가를 실행하고 요구 사항이 깨지면 작업을 실패시킵니다. Phoenix는 각 실행을 데이터셋에 대한 실험으로 기록하므로 실패한 사례와 그 트레이스를 열어 볼 수 있습니다.

Phoenix는 CI에서 평가하는 네 가지 방법을 지원합니다. 네 가지 모두 실험을 기록합니다. 무엇을 테스트하는지, 무엇이 CI 결과를 결정하는지가 다릅니다.

| | [pytest](pytest.md) | [Vitest와 Jest](vitest-jest.md) | [Harbor](harbor-ci.md) | [SDK 실험](../../datasets-and-experiments/how-to-experiments/running-experiments.md) |
| --- | --- | --- | --- | --- |
| **테스트 대상** | Python 함수, 프롬프트 또는 에이전트 호출을 한 번에 테스트 사례 하나씩 | TypeScript로 같은 대상 | 에이전트가 완료한 작업: 에이전트가 변경한 파일, 데이터, 서비스 | 데이터셋의 모든 예제에 대한 하나의 작업 |
| **테스트 사례** | 표시된 pytest 테스트 | `px.test` | 태스크: 지시문, 환경, 테스트 | 데이터셋 예제 |
| **CI를 실패시키는 것** | `assert` | `expect` 또는 인수 기준 | pass@1 같은 검증기 보상에 대한 게이트 스크립트 | 평가 결과를 바탕으로 한 자체 스크립트 |
| **결정성** | 코드 확인은 결정적입니다. LLM 심사자는 그렇지 않습니다. | pytest와 같음 | 검증기는 샌드박스를 검사하는 코드입니다. 반복 시도로 에이전트의 변동을 측정합니다. | 평가자에 따라 다름 |
| **실행 위치** | CI 러너 | CI 러너 | 시도마다 새 샌드박스. Docker 또는 Daytona, E2B, Modal 같은 클라우드 샌드박스 | 자체 코드 |
| **Phoenix가 기록하는 것** | 테스트 실행마다 실험 하나, `pass` 주석, 테스트가 기록하는 주석 | 스위트 실행마다 실험 하나, `pass` 주석, 테스트가 기록하는 주석 | 에이전트 설정마다 실험 하나, `reward`와 `infra_ok` 평가, 시도마다 트레이스 하나 | 출력, 평가, 트레이스가 있는 실험 하나 |
| **사용하는 경우** | 앱이 Python이고 각 사례가 입력과 예상 결과로 이루어져 있음 | 앱이 TypeScript임 | 환경에서 작업을 수행하는 에이전트를 테스트하거나 에이전트와 모델을 비교함 | 데이터셋이 있고 테스트 러너 밖에서 작업의 버전을 비교함 |

## Harbor로 에이전트 테스트하기

코드를 편집하거나, 명령을 실행하거나, 데이터를 변경하는 에이전트는 답변에 대한 어서션으로 확인하기 어렵습니다. 답변은 실제로 이루어지지 않은 수정을 했다고 주장할 수 있습니다. [Harbor](https://harborframework.com/)는 대신 결과를 확인합니다.

- **검증기가 최종 상태를 채점합니다.** 각 시도는 새 샌드박스에서 실행됩니다. Harbor는 에이전트가 멈춘 뒤에만 태스크의 테스트를 샌드박스에 복사하므로 에이전트는 테스트를 보거나 변경할 수 없습니다. 검증기는 테스트를 실행하고, 통과하면 1, 실패하면 0 같은 보상을 씁니다.
- **시도를 반복합니다.** 같은 에이전트가 태스크를 한 번 통과하고 다음에는 실패할 수 있습니다. Harbor는 각 태스크를 k번 실행하므로(`-k` 또는 `n_attempts`) 점수는 운 좋은 한 번의 실행이 아니라 비율입니다.
- **Phoenix가 모든 시도를 기록합니다.** [Phoenix 플러그인](../../integrations/evaluation-integrations/harbor.md)은 각 에이전트 설정을 실험으로, 각 시도를 보상이 있는 실행으로, 에이전트의 단계를 트레이스로 기록합니다.

이진 보상을 사용하는 작업은 두 숫자로 요약됩니다. pass@1은 전체 시도 중 통과한 비율로, 에이전트가 얼마나 신뢰할 만한지를 나타냅니다. pass@k는 k번의 시도 중 한 번 이상 통과한 태스크의 비율로, 재시도로 에이전트가 무엇을 해결할 수 있는지를 나타냅니다.

[다이어그램: Harbor가 태스크마다 k번 시도하고 pass@1과 pass@3으로 각 에이전트를 채점하는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/harbor-pass-at-k.html?theme=light&layout=wide&v=6d9ee1921b907fca)

이 작업에서는 두 에이전트가 각각 네 개의 태스크를 세 번씩 실행합니다. claude-code는 12번의 시도 중 8번을 통과하므로 pass@1이 0.67입니다. `patch-cve`는 한 번도 통과하지 못하므로 pass@3은 0.75입니다. codex는 12번 중 6번만 통과해 pass@1이 0.50이지만, 모든 태스크를 한 번 이상 통과해 pass@3은 1.00입니다. pass@1로는 claude-code가 1위이고 pass@3으로는 codex가 1위입니다. 의존하는 동작에는 pass@1로 CI에 게이트를 두고, 아직 개선 중인 더 어려운 태스크에는 pass@k를 추적하세요.

CI에서 실행하려면 [Harbor로 CI에서 에이전트 평가하기](harbor-ci.md)를 참고하세요.

## 여러 방식의 공통점

- **테스트가 결정하고 Phoenix가 기록합니다.** 어서션, 인수 기준 또는 게이트 스크립트가 CI 작업을 실패시킵니다. Phoenix의 낮은 점수 자체는 CI를 실패시키지 않습니다.
- **스위트마다 데이터셋이 하나입니다.** 각 실행은 같은 데이터셋에 실험을 추가하므로 두 커밋의 실험을 비교할 수 있습니다.
- **반복.** pytest와 Vitest는 `repetitions`를, Harbor는 `-k`를 받습니다. LLM이 출력이나 점수를 생성하면 3 이상을 사용하세요.

## 다음 단계

- [pytest로 CI에서 평가하기](pytest.md): pytest 테스트를 실험으로 기록합니다.
- [Vitest와 Jest로 CI에서 평가하기](vitest-jest.md): TypeScript 테스트를 실험으로 기록합니다.
- [Harbor로 CI에서 에이전트 평가하기](harbor-ci.md): 샌드박스 에이전트 태스크를 실행하고 pass@1과 pass@k로 게이트를 둡니다.
- [SDK로 실험 실행하기](../../datasets-and-experiments/how-to-experiments/running-experiments.md): 코드에서 데이터셋에 작업과 평가자를 실행합니다.
