<!-- 원문: https://docs.langchain.com/langsmith/dataset-json-types | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터셋의 미리 만들어진 JSON 스키마 타입

LangSmith에서는 데이터 일관성을 보장하고 예제가 평가 실행 같은 이후 처리에 알맞은 형식이 되도록 데이터셋 스키마의 입력과 출력에 스키마를 설정할 것을 권장합니다.

LLM 워크플로를 더 잘 지원하기 위해 LangSmith는 미리 정의된 몇 가지 타입을 지원합니다. 이 스키마는 LangSmith API가 공개적으로 호스팅하며, [JSON 스키마 참조](https://json-schema.org/understanding-json-schema/structuring#dollarref)를 사용해 데이터셋 스키마에 정의할 수 있습니다. 사용할 수 있는 스키마는 아래 표와 같습니다.

| 타입    | JSON 스키마 참조 링크 | 용도 |
| ------- | --- | --- |
| Message | [https://api.smith.langchain.com/public/schemas/v1/message.json](https://api.smith.langchain.com/public/schemas/v1/message.json) | OpenAI 표준 형식에 따라 채팅 모델로 보내는 메시지를 나타냅니다. |
| Tool    | [https://api.smith.langchain.com/public/schemas/v1/tooldef.json](https://api.smith.langchain.com/public/schemas/v1/tooldef.json) | 채팅 모델이 함수 호출에 사용할 수 있는 도구 정의로, JSON 스키마에서 착안한 OpenAI의 함수 형식으로 정의됩니다. |

LangSmith에서는 위의 미리 만들어진 타입을 트레이스에서 수집해 데이터셋에 추가하는 일련의 변환을 정의할 수 있습니다. 사용할 수 있는 변환에 대한 자세한 내용은 [레퍼런스](dataset-transformations.md)를 참고하세요.
