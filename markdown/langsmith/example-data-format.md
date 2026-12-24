<!-- 원문: https://docs.langchain.com/langsmith/example-data-format | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 예제 데이터 형식

!!! note

    이 내용을 살펴보기 전에 다음을 읽어 두면 도움이 됩니다.

    * [평가 개념 안내](evaluation-concepts.md)

LangSmith는 다음과 같이 데이터셋에 예제를 저장합니다.

| 필드 이름          | 타입     | 설명 |
| ------------------- | -------- | --- |
| **id**              | UUID     | 예제의 고유 식별자. |
| **name**            | string   | 예제의 이름. |
| **created\_at**     | datetime | 이 예제가 만들어진 시각 |
| **modified\_at**    | datetime | 이 예제가 마지막으로 수정된 시각 |
| **inputs**          | object   | 예제 입력의 맵. |
| **outputs**         | object   | 실행이 생성한 출력의 맵 또는 집합. |
| **dataset\_id**     | UUID     | 예제가 속한 데이터셋 |
| **source\_run\_id** | UUID     | LangSmith [`Run`](run-data-format.md)에서 만든 예제의 경우 해당 실행의 ID |
| **source\_thread\_id** | string   | [스레드](observability-concepts.md#threads)나 스레드의 실행에서 만든 예제의 경우 해당 스레드의 ID |
| **metadata**        | object   | 예제에 저장할 수 있는, 사용자 또는 SDK가 정의한 추가 정보의 맵. |

평가에서 예제가 사용되는 방식에 대해 더 알아보려면 [LLM 애플리케이션 평가하기](evaluate-llm-application.md) 방법 안내를 읽어 보세요.

!!! tip

    `outputs` 필드에는 검토자가 올바른 답변에 대해 자유 형식으로 작성한 주장인 [어서션](assertions.md)도 담을 수 있습니다. 오프라인 평가자는 `reference_outputs["assertions"]`에서 이를 읽습니다.
