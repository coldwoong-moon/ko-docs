<!-- 원문: https://docs.langchain.com/oss/python/langgraph/errors/MULTIPLE_SUBGRAPHS | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# MULTIPLE_SUBGRAPHS

이 오류는 [노드 안에서 서브그래프를 호출](../use-subgraphs.md#call-a-subgraph-inside-a-node)하는 일을 여러 번 하고, 그 서브그래프가 `checkpointer=True`(연속 모드)로 컴파일되었을 때 발생합니다.

## 문제 해결

요구 사항에 따라 다음 중 하나를 선택하세요.

1. **인터럽트가 필요 없나요?** 체크포인트 저장을 완전히 끄려면 `checkpointer=False`를 사용합니다.

    ```python
    subgraph = subgraph_builder.compile(checkpointer=False)
    ```

2. **인터럽트는 필요하지만 호출 간 지속성은 필요 없나요?** `checkpointer`를 생략해 기본 상속 모드를 사용합니다.

    ```python
    subgraph = subgraph_builder.compile()
    ```

    호출마다 고유한 네임스페이스를 받으므로 병렬 실행이 작동합니다. 서브그래프는 매번 새로 시작하지만 `interrupt()`를 사용할 수 있습니다.

3. **호출 간 지속성이 필요한가요?** `checkpointer=True`를 사용합니다. LangGraph는 충돌을 막기 위해 호출마다 위치 기반 네임스페이스 접미사(`calling_node`, `calling_node|1` 등)를 할당합니다. 안정적인 이름 기반 네임스페이스가 필요하면 각 서브그래프를 고유한 노드 이름으로 감싸세요. [병렬 서브그래프](../use-subgraphs.md#subgraph-persistence)를 참고하세요.

## 관련 문서

- [서브그래프 지속성](../use-subgraphs.md#subgraph-persistence): 체크포인터 모드의 전체 비교
- [지속성](../persistence.md): LangGraph에서 체크포인터가 작동하는 방식
