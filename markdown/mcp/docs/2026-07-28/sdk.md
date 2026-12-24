<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/sdk | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SDK

Model Context Protocol로 개발하기 위한 공식 SDK

공식 SDK를 사용해 MCP 서버와 클라이언트를 만드세요. SDK는 기능 완성도, 프로토콜 지원, 유지 관리 수준에 따라 등급으로 분류됩니다. [SDK 등급](https://modelcontextprotocol.io/community/sdk-tiers)에 대해 자세히 알아보세요.

## 사용 가능한 SDK

| SDK                                                                                             | 저장소                                                                                    |                                                   등급 |
| :---------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- | -----------------------------------------------------: |
| [TypeScript](https://ts.sdk.modelcontextprotocol.io) | [modelcontextprotocol/typescript-sdk](https://github.com/modelcontextprotocol/typescript-sdk) |   1등급 |
| [Python](https://py.sdk.modelcontextprotocol.io)        | [modelcontextprotocol/python-sdk](https://github.com/modelcontextprotocol/python-sdk)         |   1등급 |
| [C#](https://csharp.sdk.modelcontextprotocol.io)      | [modelcontextprotocol/csharp-sdk](https://github.com/modelcontextprotocol/csharp-sdk)         |   1등급 |
| [Go](https://go.sdk.modelcontextprotocol.io)            | [modelcontextprotocol/go-sdk](https://github.com/modelcontextprotocol/go-sdk)                 |   1등급 |
| [Rust](https://rust.sdk.modelcontextprotocol.io)          | [modelcontextprotocol/rust-sdk](https://github.com/modelcontextprotocol/rust-sdk)             |   1등급 |
| [Ruby](https://ruby.sdk.modelcontextprotocol.io)           | [modelcontextprotocol/ruby-sdk](https://github.com/modelcontextprotocol/ruby-sdk)             |   1등급 |
| Swift                                                    | [modelcontextprotocol/swift-sdk](https://github.com/modelcontextprotocol/swift-sdk)           |   1등급 |
| [Java](https://java.sdk.modelcontextprotocol.io)          | [modelcontextprotocol/java-sdk](https://github.com/modelcontextprotocol/java-sdk)             | 2등급 |
| [PHP](https://php.sdk.modelcontextprotocol.io)             | [modelcontextprotocol/php-sdk](https://github.com/modelcontextprotocol/php-sdk)               | 3등급 |
| [Kotlin](https://kotlin.sdk.modelcontextprotocol.io)  | [modelcontextprotocol/kotlin-sdk](https://github.com/modelcontextprotocol/kotlin-sdk)         | 3등급 |

각 등급의 의미에 대한 자세한 내용은 [SDK 등급 체계](https://modelcontextprotocol.io/community/sdk-tiers)를 참고하세요.

## 시작하기

각 SDK는 해당 언어의 관용 표현과 모범 사례를 따릅니다. SDK마다 새 프로토콜 리비전을 채택하는 일정이 다르므로, 지원하는 리비전은 각 SDK의 문서에서 확인하세요. 모든 SDK는 다음을 지원합니다.

- 도구, 리소스, 프롬프트를 노출하는 MCP 서버 만들기
- 어떤 MCP 서버에든 연결할 수 있는 MCP 클라이언트 만들기
- 로컬 및 원격 트랜스포트 프로토콜
- 타입 안전성을 갖춘 프로토콜 준수

설치 방법, 문서, 예제는 선택한 언어의 SDK 페이지에서 확인하세요.

## 다음 단계

MCP로 개발을 시작할 준비가 되었나요? 경로를 선택하세요.

- **[서버 만들기](develop/build-server.md)**: 첫 MCP 서버를 만드는 방법을 알아봅니다
- **[클라이언트 만들기](develop/build-client.md)**: MCP 서버에 연결하는 애플리케이션을 만듭니다
