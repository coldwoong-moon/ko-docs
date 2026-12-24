<!-- 원문: https://docs.langchain.com/oss/python/langchain/errors/OUTPUT_PARSING_FAILURE | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# OUTPUT_PARSING_FAILURE

[출력 파서](https://reference.langchain.com/python/langchain-core/output_parsers)가 모델 출력을 기대한 대로 처리하지 못했습니다.

!!! note

    레거시 LangChain 에이전트와 체인 같은 일부 미리 만들어진 구성 요소는 내부적으로 출력 파서를 사용할 수 있으므로, 출력 파서를 눈에 보이게 인스턴스화해 사용하지 않더라도 이 오류가 나타날 수 있습니다.

## 문제 해결

- 파싱할 수 있는 값을 안정적으로 출력하도록, 가능하면 출력 파서 없이 도구 호출이나 다른 구조화된 출력 기법을 사용하는 것을 고려하세요.
- 프롬프트에 더 정확한 형식 지시를 추가하세요.
- 더 작거나 역량이 낮은 모델을 사용한다면 역량이 더 높은 모델을 사용해 보세요.
