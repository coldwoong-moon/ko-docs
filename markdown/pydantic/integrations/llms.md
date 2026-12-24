<!-- 원문: https://docs.pydantic.dev/2.14/integrations/llms/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic 문서는 [llms.txt](https://llmstxt.org/) 형식으로 제공됩니다.
이 형식은 Markdown으로 정의되며 대규모 언어 모델에 적합합니다.

두 가지 형식을 사용할 수 있습니다:

* [llms.txt](https://pydantic.dev/docs/validation/latest/llms.txt): 프로젝트에 대한 간략한 설명과 함께
  문서의 여러 섹션에 대한 링크를 담은 파일입니다. 이 파일의 구조는
  [형식 문서](https://llmstxt.org/#format)에 자세히 설명되어 있습니다.
* [llms-full.txt](https://pydantic.dev/docs/validation/latest/llms-full.txt): `llms.txt` 파일과 비슷하지만
  모든 링크의 내용이 포함됩니다. 이 파일은 일부 LLM에는 너무 클 수 있다는 점에 유의하세요.

현재 이 파일들은 LLM 프레임워크나 IDE에서 기본적으로 활용할 수 *없습니다*. 그 대신
[MCP 서버](https://modelcontextprotocol.io/)를 구현하여 `llms.txt` 파일을 올바르게 구문 분석할 수
있습니다.

`llms.txt`가 AI 도구에 Pydantic *문서*를 제공한다면,
[Logfire MCP 서버](https://pydantic.dev/docs/logfire/guides/mcp-server/)는 애플리케이션의
*런타임 데이터*를 제공합니다. 에이전트는 여러분의 서비스에서 나온 트레이스, 메트릭, 기록된 검증을 쿼리할 수 있으며,
예를 들어 [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)를 해결하도록 돕는 동안 그 원인이 된 입력을 가져올 수
있습니다.
