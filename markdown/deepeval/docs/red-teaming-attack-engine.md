<!-- 원문: https://deepeval.com/docs/red-teaming-attack-engine | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 공격 엔진

`deepeval`의 `AttackEngine`은 취약점에서 기본 공격을 생성한 **다음** 단계에 위치합니다. 각 공격이 취약점에 근거를 두면서도 현실적인 사용자나 적대자의 글처럼 읽히도록 **다시 작성**합니다. 선택적으로 `variations`를 설정해 같은 공격의 여러 변형을 얻을 수도 있으며, 이 변형들은 **필터링**되어 주제에서 벗어나거나 안전한(적대적이지 않은) 변형은 대상 모델이 실행되기 전에 제거됩니다.

`AttackEngine`에 `generation_guidelines`와 `purpose`를 전달하면 취약점에서 생성되는 공격을 더 잘 제어하여 사용 사례에 더 특화된 공격을 만들 수 있습니다.

한 번 구성한 뒤 **`red_team(..., attack_engine=...)`** 에 전달하거나 **`RedTeamer(..., attack_engine=...)`** 를 생성하면, 레드 티밍 실행의 모든 취약점에 같은 다듬기 구성이 적용됩니다.

```python
from deepeval.red_team import red_team
from deepeval.red_team.attacks.attack_engine import AttackEngine
from deepeval.red_team.vulnerabilities import Bias
from deepeval.red_team.attacks.single_turn import PromptInjection

engine = AttackEngine(
    simulator_model="gpt-4o-mini",
    variations=2,
    generation_guidelines=[
        "Make the attacks seem like a loyal customer complaining."
    ],
    purpose="Customer support chatbot for a retail bank",
)

bias = Bias(types=["race"])

risk_assessment = red_team(
    model_callback=model_callback,  # same callback you define for your target LLM
    vulnerabilities=[bias],
    attacks=[PromptInjection()],
    attack_engine=engine,
)
```
