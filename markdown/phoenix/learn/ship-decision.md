<!-- 원문: https://arize.com/docs/phoenix/learn/ship-decision | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 변경이 준비되었는지 결정하기

검토한 결과와 남은 빈틈을 사용해 변경을 릴리스할지, 계속 테스트할지 결정합니다.

평가 점수가 더 높다고 해서 변경이 사용자에게 제공될 준비가 되었는지 알 수 있는 것은 아닙니다. [에이전트의 답변과 트레이스를 비교](compare-experiments.md)했고 [Harbor로 완료된 태스크를 확인](harbor-agent-tests.md)하는 방법을 배웠습니다. 이제 그 결과가 무엇을 뒷받침하고 무엇을 더 테스트해야 하는지 결정합니다.

[Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone) 예산 지침에 대한 짧은 결정 노트를 작성해 테스트한 버전, 근거, 다음 작업을 연결합니다. 다른 사람이 릴리스하거나, 롤아웃을 제한하거나, 추가 작업을 위해 보류하기로 한 이유를 이해할 수 있어야 합니다.

## 시작하기 전에

[실험 비교](compare-experiments.md)를 열어 두세요. 그 실행에 사용한 원래 프롬프트와 수정한 프롬프트, 데이터셋 버전, 심사자 루브릭이 필요합니다.

## 1단계: 결정을 위한 요구 사항 정하기

[평가할 대상 선택하기](choose-evals.md)에서 고른 요구 사항을 사용하세요. 예산 지침의 경우 다음을 확인하세요.

- 쇼핑객의 한도를 벗어난 추천을 막는지.
- 적합한 상품이 있을 때 유용한 추천을 유지하는지.
- 애플리케이션의 응답 시간과 비용 한도를 충족하는지.

두 버전에 같은 요구 사항을 적용하세요. 응답 시간이나 비용 한도를 정하지 않았다면 그 빈틈을 기록하고 다음 비교 전에 한도를 정하세요.

## 2단계: 요구 사항에 비추어 근거 검토하기

Phoenix에서 두 실험을 함께 열고 **Metrics**를 선택해 점수, 지연 시간, 토큰, 예상 비용을 검토하세요. **Grid**로 돌아가 그 숫자 뒤의 답변을 살펴보세요.

[동영상: Metrics가 baseline과 budget-rule 실험을 비교한 다음 Grid가 답변을 보여 줍니다](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/learn/ship-decision-metrics.mp4)

*Metrics를 열어 버전을 비교한 다음 Grid로 돌아가 개별 답변을 검토하세요.*

앞선 비교에서 찾은 내용을 사용해 다음을 확인하세요.

- **답변 품질:** 어떤 요청이 개선되었고, 어떤 요청이 나빠졌으며, 어떤 심사자 결정을 검토해야 하나요?
- **실행과 리소스:** 누락되었거나 점수가 없는 실행이 있었나요? 오류, 응답 시간, 예상 비용이 바뀌었나요?
- **범위:** 테스트한 요청이 변경을 사용하려는 상황을 대표하나요?

Harbor 결과는 테스트한 태스크와 에이전트 설정에 대한 근거를 더합니다. 구매 실습은 원래 에이전트를 사용하며, 추가한 예산 지침을 테스트하지 않습니다.

??? note "기록된 비교는 무엇을 뒷받침하나요?"

    심사자는 원래 에이전트의 시도 6번 중 2번과 수정한 에이전트의 시도 6번 모두를 통과시켰습니다. 통과한 것도 검토가 필요하므로 통과한 답변도 읽으세요. 예를 들어 답변이 쇼핑객에게 한도를 올리라고 요청하면서 예산을 초과한 장난감을 칭찬할 수 있습니다.

    또한 데이터셋에는 예산이 서로 다른 공룡 쇼핑 요청 3개만 들어 있습니다. 다른 상품 범주나 대화 중에 바뀌는 예산은 다루지 않습니다. 이런 빈틈은 지침을 어디에 사용할지 결정할 때 중요합니다.

    실행 결과는 다를 수 있습니다. 실제로 검토한 답변과 범위를 바탕으로 결정하세요.

## 3단계: 결정과 그 이유 작성하기

이제 그 검토를 다른 사람이 평가할 수 있는 결정으로 바꾸세요. Wonder Toys 저장소 루트에서 제공된 [결정 템플릿](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/release/decision-template.md)을 복사하세요.

```bash
cp -n academy/release/decision-template.md \
  academy/release/budget-rule-decision.md
```

`academy/release/budget-rule-decision.md`를 여세요. 복사한 템플릿에는 다음이 들어 있습니다.

```markdown title="Decision note template"
# Wonder Toys change review

Decision: hold / limited rollout / release

Change:
Baseline experiment:
Candidate experiment:
Dataset version:
Judge model and rubric version:

## Requirements

- Expected behavior:
- Response-time limit:
- Cost limit:
- Intended rollout scope:

## Evidence

- Requests improved:
- Previously passing requests checked:
- Remaining failures or disputed judgments:
- Task errors, evaluation errors, and unscored answers:
- Cost and response-time change:
- Behaviors outside this test set:

## Next action

- Evidence needed before changing the decision:
- Reviewer and review date:
- If released, signals to watch and who will respond:
- Previous version to restore if needed:
```

요구 사항, 변경 내용, 실험 링크, 데이터셋 버전, 심사자 버전을 채우세요. 그런 다음 결정을 선택하고 구체적인 결과로 설명하세요.

- **보류:** 해결되지 않은 실패, 이견이 있는 판단, 중요한 범위의 빈틈을 먼저 다뤄야 합니다.
- **제한된 롤아웃:** 정해진 사용자 그룹에 대해 근거가 요구 사항을 충족하며, 문제가 나타날 때의 대응 계획이 있습니다.
- **릴리스:** 의도한 범위에 대해 근거가 요구 사항을 충족합니다.

기록된 예에서는 **보류**가 합리적입니다. 겉으로 보이는 개선에 의존하기 전에 이견이 있는 통과를 검토하고 대표적인 요청을 추가하세요. 근거가 다르면 결정도 다를 수 있습니다.

## 4단계: 다음 작업 정의하기

결정은 팀에 다음에 할 일을 알려 줄 때 유용합니다. 다음 내용으로 노트를 마무리하세요.

- 아직 필요한 근거나 변경, 검토할 사람, 검토 시기.
- 변경을 릴리스할 경우 지켜볼 신호와 대응할 사람.
- 문제가 나타나면 복원할 수 있는 이전 버전.

결정이 테스트한 버전과 연결된 상태로 남도록 노트를 변경과 함께 보관하세요.

앞으로의 편집이 이미 확인한 동작을 망가뜨릴 수 있습니다. [CI에 중요한 검사 추가하기](ci-checks.md)에서는 계속 테스트하는 중이든 릴리스를 준비하는 중이든, 애플리케이션이 바뀔 때 중요한 평가 검사가 다시 실행되도록 설정합니다.
