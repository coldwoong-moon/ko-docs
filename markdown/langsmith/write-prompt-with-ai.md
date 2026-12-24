<!-- 원문: https://docs.langchain.com/langsmith/write-prompt-with-ai | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AI로 프롬프트 작성하기

프롬프트 캔버스를 사용하면 LLM의 도움을 받아 프롬프트를 쉽게 편집할 수 있습니다. 긴 프롬프트를 더 빠르게 반복 개선할 수 있고, 프롬프트 전반의 문체나 어조를 바꾸기도 더 쉽습니다. 프롬프트의 메시지 위에 있는 빛나는 지팡이 아이콘을 클릭하면 프롬프트 캔버스로 들어갈 수 있습니다.

![프롬프트 캔버스 열기](../../langsmith/img/prompt-canvas-open.gif.webp)

## 채팅 사이드바

채팅 사이드바를 사용해 프롬프트에 관해 질문하거나, 프롬프트를 어떻게 다시 쓸지 LLM에 자연어로 지시할 수 있습니다.

![프롬프트 캔버스 다시 쓰기](../../langsmith/img/prompt-canvas-rewrite.gif.webp)

!!! note

    프롬프트를 직접 편집할 수도 있으며, LLM을 **꼭** 사용해야 하는 것은 아닙니다. 어떻게 편집할지 알고 있어 직접 고치고 싶을 때 유용합니다.

## 빠른 작업

마우스 클릭 한 번으로 프롬프트의 읽기 수준이나 길이를 바꾸는 빠른 작업이 있습니다.

![프롬프트 캔버스 빠른 작업](../../langsmith/img/prompt-canvas-quick-actions.gif.webp)

## 사용자 지정 빠른 작업

LangSmith에서 작업 중인 모든 프롬프트에 편하게 사용할 수 있도록 자신만의 사용자 지정 빠른 작업을 저장할 수도 있습니다.

![프롬프트 캔버스 사용자 지정 빠른 작업](../../langsmith/img/prompt-canvas-custom-quick-action.gif.webp)

## 차이 비교

캔버스 오른쪽 위의 diff 슬라이더를 선택하면 프롬프트 버전 사이의 구체적인 차이를 볼 수도 있습니다.

![프롬프트 캔버스 차이 비교](../../langsmith/img/prompt-canvas-diff.gif.webp)

## 프롬프트 저장하고 사용하기

마지막으로, 오른쪽 아래의 "Use this Version" 버튼을 클릭해 캔버스에서 만든 프롬프트를 저장할 수 있습니다.

![프롬프트 캔버스 저장](../../langsmith/img/prompt-canvas-save.gif.webp)
