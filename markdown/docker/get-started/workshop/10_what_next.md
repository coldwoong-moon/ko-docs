<!-- 원문: https://github.com/docker/docs/blob/445b3c4fbb0c103749f699fa2e1a3eda2da7e1c6/content/get-started/workshop/10_what_next.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 워크숍 이후의 다음 단계

Docker 워크숍을 마친 것을 축하합니다. 애플리케이션을 컨테이너화하고, 다중 컨테이너 설정을 다루고, Docker Compose를 사용하고, 이미지 빌드 모범 사례를 적용하는 방법을 배웠습니다.

다음으로 살펴볼 내용은 다음과 같습니다.

## 이미지 보호하기

이제 모든 사람에게 무료로 제공되는, 안전하고 최소한이며 프로덕션에 바로 쓸 수 있는 베이스 이미지인 Docker Hardened Images로 이미지 빌드 실력을 한 단계 끌어올리세요.

- [Docker Hardened Images란 무엇인가요?](https://docs.docker.com/dhi/explore/what/): CVE가 거의 없는 안전하고 최소한이며 프로덕션에 바로 쓸 수 있는 베이스 이미지를 이해합니다.
- [DHI 시작하기](https://docs.docker.com/dhi/get-started/): 몇 분 만에 첫 번째 Docker Hardened Image를 가져와 실행합니다.
- [강화된 이미지 사용하기](https://docs.docker.com/dhi/how-to/use/): Dockerfile과 CI/CD 파이프라인에서 DHI를 사용하는 방법을 배웁니다.
- [DHI 카탈로그 살펴보기](https://docs.docker.com/dhi/how-to/search-evaluate/): 사용할 수 있는 강화된 이미지, 변형, 보안 증명을 둘러봅니다.

## AI로 만들기

Docker를 사용하면 AI 모델을 로컬에서 실행하고 에이전트형 AI 애플리케이션을 쉽게 만들 수 있습니다. Docker의 AI 도구를 살펴보고 AI 기반 앱을 만들어 보세요.

- [Docker Model Runner](https://docs.docker.com/ai/model-runner/): OpenAI 호환 API와 함께 익숙한 Docker 명령으로 AI 모델을 로컬에서 실행하고 관리합니다.
- [MCP Toolkit](https://docs.docker.com/ai/mcp-catalog-and-toolkit/toolkit/): AI 에이전트를 뒷받침할 컨테이너화된 MCP 서버를 설정하고, 관리하고, 실행합니다.
- [Docker Agent로 AI 에이전트 만들기](https://docs.docker.com/ai/docker-agent/): 협력해 복잡한 문제를 해결하는 전문 AI 에이전트 팀을 만듭니다.
- [Compose에서 AI 모델 사용하기](../../compose/how-tos/models-and-compose.md): Docker Compose 애플리케이션에 AI 모델 의존성을 정의합니다.

## 언어별 가이드

실습 튜토리얼을 통해 배운 내용을 선호하는 프로그래밍 언어에 적용해 보세요.

- [Node.js](https://docs.docker.com/guides/language/nodejs/): Node.js 애플리케이션을 컨테이너화하고 개발하는 방법을 배웁니다.
- [Python](../../guides/python.md): 컨테이너에서 Python 애플리케이션을 빌드하고 실행합니다.
- [Java](https://docs.docker.com/guides/language/java/): 모범 사례에 따라 Java 애플리케이션을 컨테이너화합니다.
- [Go](https://docs.docker.com/guides/language/golang/): Docker를 사용해 Go 애플리케이션을 개발하고 배포합니다.
