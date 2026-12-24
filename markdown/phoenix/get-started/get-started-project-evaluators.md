<!-- 원문: https://arize.com/docs/phoenix/get-started/get-started-project-evaluators | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트 평가자 시작하기

지원 에이전트의 새 답변마다 정확성을 확인하는 프로젝트 평가자를 추가합니다. [추적 설정하기](get-started-tracing.md)에서 만든 `support-agent` 프로젝트와 OpenAI API 키가 필요합니다.

## Phoenix에 OpenAI 키 제공하기

평가자는 Phoenix 서버에서 OpenAI 모델을 호출합니다. Phoenix가 실행되는 곳에 `OPENAI_API_KEY`가 설정되어 있지 않다면 **Settings**의 **AI Providers** 탭에 키를 저장하세요. [AI 제공자 설정하기](../prompt-engineering/how-to-prompts/configure-ai-providers.md#option-2-save-secrets-encrypted-in-the-database)를 참고하세요.

## 평가자 추가하기

1. `support-agent` 프로젝트를 열고 **Evaluators** 탭을 선택합니다.
2. **Response quality** 아래에서 **correctness**를 선택합니다. 새 평가자 양식이 열립니다. 이 평가자의 스팬 필터 `parent_id is None`은 각 트레이스의 루트 스팬을 선택합니다.
3. **Evaluator Prompt**에서 모델 메뉴를 엽니다. **OpenAI**를 선택합니다. 검색 필드에 `gpt-5-mini`를 입력한 다음 선택합니다.
4. **Test all**을 선택합니다. 평가자가 최신 스팬에 대해 실행되고 각 스팬의 레이블과 설명을 표시합니다. Phoenix는 이 결과를 저장하지 않습니다.

![스팬 필터가 parent_id is None이고 모델이 gpt-5-mini인 correctness 평가자 양식. 여덟 개 고객 질문의 테스트 결과에 correct 또는 incorrect 레이블, 점수, 짧은 설명이 각각 표시됩니다](../../../phoenix/img/assets_images_phoenix-docs-images_get-started_test-evaluator-2026-12.webp)

5. **Create**를 선택합니다.

## 새 트레이스 보내기

평가자는 만든 뒤에 도착하는 트레이스에 대해서만 실행됩니다. [지원 에이전트를 다시 실행하세요](get-started-tracing.md#run-the-support-agent).

몇 초 뒤 **Evaluators** 탭에 평가자가 **Healthy**로 표시됩니다. **results** 열에는 평균 점수가 표시됩니다. 정답은 각각 1점, 오답은 각각 0점입니다.

## 잘못된 답변 찾기

1. **Spans** 탭을 선택합니다.
2. 필터를 `annotations['correctness'].label == 'incorrect'`로 바꿉니다.
3. 스팬을 선택합니다. **Annotations**를 펼치고 **Table**을 선택합니다.
4. 긴 설명을 모두 읽으려면 **List** 왼쪽의 아이콘인 **Wrap each row over as many lines as it needs**를 선택합니다.

![Annotations 테이블에 표시된 잘못된 답변. 점수가 0인 incorrect라는 correctness 레이블과, 에이전트가 발행할 수 없는 환불을 했다고 답변이 주장한다는 설명이 있습니다. 그 아래에는 주문 #51877에 대한 고객의 질문과 두 번째 청구를 환불했다는 에이전트의 답변이 있습니다](../../../phoenix/img/assets_images_phoenix-docs-images_get-started_failing-span-2026-12.webp)

## 다음 단계

- [실험 실행하기](get-started-experiments.md): 지원 질문 데이터셋을 만들고 두 프롬프트를 비교합니다.
- [프로젝트 평가자 추가하기](../evaluation/project-evaluators/add-a-project-evaluator.md): 대상, 필터, 샘플링, 입력 매핑을 다룹니다.
- [프로젝트 평가자](../evaluation/project-evaluators/overview.md): 평가 대상, 평가 지연, 비용을 다룹니다.
