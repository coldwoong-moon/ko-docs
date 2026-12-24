<!-- 원문: https://arize.com/docs/phoenix/learn/playground-evals | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 플레이그라운드에서 프롬프트 변경 비교하기

모델 단계를 재생하고, 지침 하나를 변경하고, 전체 에이전트로 무엇을 테스트할지 결정합니다.

기록된 한 실행에서 쇼핑객은 \$25 미만의 장난감을 요청했지만 [Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone) 쇼핑 도우미 에이전트는 \$27.99 키트를 추천했습니다. 예산 지침이 더 명확하면 쇼핑객의 한도를 지키는 데 도움이 될까요?

[Phoenix 플레이그라운드](../prompt-engineering/overview-prompts/prompt-playground.md)에서는 모델의 지침을 편집하고 응답을 비교할 수 있습니다. 같은 모델 입력에 더 명확한 예산 지침을 시도해 전체 에이전트로 테스트할 가치가 있는지 살펴봅니다.

[다이어그램: 플레이그라운드가 기록된 같은 모델 호출에서 두 프롬프트를 비교하는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/playground-ab-replay.html?theme=light&layout=wide&v=7cb5380cfa857d91)

## 시작하기 전에

[모델, 검색, 도구 단계 읽기](read-agent-run.md)의 Wonder Toys 트레이스를 여세요. 모델이 이미 검색 결과를 받은 실행을 사용하세요. 답변은 기록된 예와 다를 수 있습니다.

## 1단계: 모델 호출 불러오기

검색 결과를 받은 모델 호출부터 시작하세요.

- 트레이스에서 `search-products` 뒤의 **ChatAnthropic** 스팬을 선택하세요.
- **Input**을 열고 반환된 상품이 포함되어 있는지 확인하세요.
- 선택한 스팬의 오른쪽 상단에서 **Prompt Playground**라는 재생 버튼을 사용해 그 모델 호출을 플레이그라운드에서 여세요.

[동영상: 선택한 모델 스팬의 Prompt Playground 버튼이 기록된 호출을 플레이그라운드에서 엽니다](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/learn/playground-open.mp4)

*포인터가 선택한 모델 스팬의 Playground 버튼을 가리킨 다음, 기록된 호출이 플레이그라운드에서 열립니다.*

플레이그라운드가 열리면 다음을 수행하세요.

- 시스템 메시지, 쇼핑객의 요청, 도구 결과, 모델, 도구가 있는지 확인하세요.
- **API Keys** 메뉴를 사용해 [모델 제공자를 설정](../prompt-engineering/how-to-prompts/configure-ai-providers.md)하세요. Wonder Toys 앱의 키가 플레이그라운드와 자동으로 공유되지는 않습니다.

출력에는 처음에 기록된 답변이 표시됩니다. 3단계에서 새 비교를 실행합니다.

## 2단계: 프롬프트 변경 하나 추가하기

이 실습에서는 명시적인 예산 지침이 응답을 바꾸는지 테스트하세요.

- **A**의 헤더에서 **Duplicate this task**를 선택해(또는 Option 키, Windows와 Linux에서는 Ctrl 키를 누른 채 **A** 탭을 드래그해) 프롬프트 **B**를 만들고, 헤더의 레이아웃 메뉴를 **Compare**로 전환해 **A**와 **B**를 나란히 보세요.
- **A**는 변경하지 마세요.
- **B**의 시스템 메시지 끝에 아래 지침을 추가하세요.

[동영상: 프롬프트 A를 복제하고, Compare 레이아웃으로 전환하고, B의 System 메시지에 예산 지침을 추가하기](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/learn/playground-compare-2026-12.mp4)

*프롬프트 A를 복제하고, Compare 레이아웃으로 전환하고, B의 System 메시지 끝에 예산 지침을 추가하세요.*

```text
Respect the shopper's stated budget. Recommend only products whose returned prices meet that limit. If no matching product fits, say so and ask whether the shopper wants to change the search. Do not recommend a more expensive product unless the shopper agrees to a new budget.
```

모델, 매개변수, 쇼핑객의 요청, 검색 결과는 그대로 두세요. 그래야 다른 변경과 섞이지 않고 지침을 평가할 수 있습니다.

## 3단계: 응답을 실행하고 비교하기

**Run**을 선택해 두 버전에서 새 응답을 받으세요. **A**는 원래 지침을 사용하고, **B**에는 추가한 예산 규칙이 들어 있습니다. 같은 쇼핑객 요청과 검색 결과에 대한 응답을 비교하세요.

- 한도를 벗어난 상품을 추천하나요?
- 맞는 상품이 없으면 그 사실을 명확히 설명하나요?
- 쇼핑객에게 답하고 있나요, 아니면 또 다른 도구 호출을 요청하고 있나요?

![통합 Output 창 위에 프롬프트 A와 B가 나란히 있는 Compare 레이아웃의 플레이그라운드. A는 25달러 예산에 27.99달러의 Dinosaur Explorer Kit를 추천하고, B는 25달러 미만의 상품 두 개를 추천하며 키트를 제외했다고 언급합니다](../../../phoenix/img/assets_images_phoenix-docs-images_learn_playground-comparison-2026-12-v2.webp)

*플레이그라운드는 두 변형을 나란히 보여 줍니다. 재생하면 답변이나 도구 호출 요청이 반환될 수 있습니다.*

출력이 도구 호출을 요청한다면 아직 최종 답변을 본 것이 아닙니다. 플레이그라운드는 요청을 표시하지만 Wonder Toys의 애플리케이션 도구를 실행하지는 않습니다. 전체 과정은 [데이터셋 실험을 실행](run-experiment.md)할 때 테스트합니다.

## 4단계: 다음에 테스트할 것 결정하기

가능한 변경을 테스트했으니 응답을 사용해 다음에 할 일을 결정하세요.

- **A와 달리 B가 예산을 지킴:** 지침을 전체 에이전트 테스트의 후보로 유지하세요.
- **B에 같은 문제가 있거나 다른 문제가 생김:** 더 테스트하기 전에 지침을 수정하고 다시 비교하세요.
- **B가 또 다른 도구 호출을 요청함:** 그 호출이 적합한 답변으로 이어지는지 전체 에이전트로 테스트하세요.

예를 들어 A가 예산을 초과한 장난감을 추천하고 B가 그것을 제외했다면, 새 지침은 이 요청에서 도움이 된 것입니다. B가 또 다른 도구 호출을 요청했다면, 도움이 되었는지 결정하기 전에 최종 답변을 확인해야 합니다.

여기서 더 나은 응답은 모델 입력 하나에 대한 근거입니다. 재생은 실행 중인 Wonder Toys 에이전트를 업데이트하지 않으며, 변경이 다른 요청에도 도움이 된다는 것을 입증하지도 않습니다.

지침을 더 테스트하려면 로컬 체크아웃의 [`academy/evaluations/prompts/budget-rule.txt`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/evaluations/prompts/budget-rule.txt)에 저장하세요. 그런 다음 [Phoenix 데이터셋 실험 실행하기](run-experiment.md)로 계속하세요. 이 실습은 그 파일을 읽어 같은 요청에서 두 에이전트 버전을 비교합니다.
