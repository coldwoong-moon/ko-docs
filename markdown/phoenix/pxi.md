<!-- 원문: https://arize.com/docs/phoenix/pxi | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# PXI

Phoenix에 내장된 AI 엔지니어링 에이전트입니다. 조사를 직접 하는 대신 맡기세요.

![PXI: Phoenix Intelligence](../../phoenix/img/assets_images_pxi_phoenix_intelligence.png.webp)

!!! warning

    PXI는 실수할 수 있습니다. 프로덕션 데이터에는 주의해서 사용하세요. 에이전트 지원은 선택 사항이며 제어할 수 있습니다. [권한과 승인](pxi-advanced.md#permissions-and-approval)을 참고하세요.

**PXI**("*픽시(pixie)*"로 발음, **Phoenix Intelligence**의 줄임말)는 코드베이스 대신 관측성 데이터를 대상으로 하는 코딩 에이전트입니다. 지금 보고 있는 페이지를 읽으므로 트레이스, 프롬프트, 실험을 직접 클릭하며 돌아다니는 대신 조사를 맡길 수 있습니다.

[동영상](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/pxi/pxi_playground.mp4)

## 기능

- **실패 조사**: 실패한 트레이스를 살펴보고 근본 원인을 제안합니다.
- **프롬프트 반복 개선**: 플레이그라운드 프롬프트를 읽고, 편집하고, 테스트하며, 모든 변경은 승인할 수 있는 diff로 표시됩니다.
- **프로젝트 평가자 만들기**: 프로젝트의 평가자 양식을 채우고, 최근 스팬, 트레이스, 세션에서 평가자를 테스트하고, 생성합니다. [프로젝트 평가자](evaluation/project-evaluators/overview.md)를 참고하세요.
- **데이터에 대한 추론**: Phoenix 인스턴스에 쿼리해 평가와 대시보드로는 답할 수 없는 질문에 답합니다.
- **제품 조작**: 사용자가 하는 것처럼 Phoenix 데이터를 탐색하고, 필터링하고, 전환합니다.

## 시작하기

1. **모델 설정하기**

    OpenAI, Anthropic, Gemini, AWS Bedrock, 또는 **Settings → AI Providers**의 사용자 지정 제공자 중 하나 이상에 자격 증명을 설정합니다. PXI의 기본값은 Anthropic 모델이므로 설정한 제공자와 맞는 모델을 선택하세요. [자체 모델 사용하기](pxi-advanced.md#bring-your-own-model)를 참고하세요.

2. **열기**

    아무 Phoenix 페이지에서나 어시스턴트 버튼을 클릭하거나 <kbd>⌘I</kbd>(Windows와 Linux에서는 <kbd>Ctrl+I</kbd>)를 누릅니다. 처음에는 동의 화면을 수락합니다.

3. **질문하기**

    실패한 트레이스에서 "*why did this fail?*"이라고 물어보세요. 프롬프트 플레이그라운드에서는 "*make this prompt more robust to empty input.*"이라고 해 보세요. ID를 붙여 넣거나 데이터를 복사할 필요가 없습니다.

## 전체 워크플로 시도하기

[실험 실행하기](get-started/get-started-experiments.md) 흐름을 PXI에 맡긴 것입니다. 아무 페이지에서나 다음을 붙여 넣으세요.

```text
Create a dataset called support-agent-policy-questions with these 3 examples, input {"question": ...} and output {"expected_answer": ...}:
1. "How do I return a jacket that doesn't fit?" -> "Start a return within 30 days of delivery; the jacket must be unworn with the tags attached. The return label costs $5.95, deducted from the refund."
2. "I was charged twice for order #51877. Can you refund the second charge?" -> "The second charge is a temporary card authorization, not a charge. It drops off within 3 business days, so no refund is needed."
3. "Do you ship to Canada, and will I pay customs fees?" -> "Yes. Shipping to Canada is a flat $12, and duties and taxes are collected at checkout, so nothing is due on delivery."
Then add an LLM evaluator named correctness that labels each output true or false against the expected answer, using only {{input}}, {{output}}, and {{reference}} as template variables. Run the prompt "You are a customer support agent for an online store. Answer the customer's question. Question: {{question}}" over the dataset as an experiment and tell me which examples scored lowest and why.
```

PXI는 무언가를 저장하기 전에 승인할 수 있도록 데이터셋과 평가자를 카드로 표시한 다음, 실험을 스스로 실행합니다. 승인을 켜 두세요. **Bypass Approval**은 이 카드를 건너뛰므로 PXI가 데이터로 무엇을 하는지 확인할 때까지 꺼 두세요.

프롬프트가 매장의 정책을 전혀 모르므로 모든 예제의 점수가 0입니다. 그러면 다음과 같이 답하세요.

```text
Add this policy to the prompt and rerun: returns within 30 days of delivery, unworn with tags attached, and the return label costs $5.95, deducted from the refund; a second charge for the same order is a temporary card authorization that drops off within 3 business days, so no refund is needed; shipping to Canada is a flat $12, with duties and taxes collected at checkout.
```

## 다음 단계

- [PXI 고급](pxi-advanced.md): 스킬, 대화, 권한 모델, 터미널 클라이언트, 슬래시 명령, 모델 제공자, 모든 설정.
