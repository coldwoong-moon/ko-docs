<!-- 원문: https://docs.docker.com/ai/skills/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Skills

Docker Skills는 호환되는 AI 코딩 에이전트를 위한 Docker의 공식 오픈 소스 지침입니다. Dockerfile 개선, Compose 애플리케이션 설정, 공식 Docker 문서를 사용한 질문 답변 등 에이전트의 Docker 작업을 도와줍니다. 이 모음은 계속 발전하며 모든 Docker 제품을 다루지는 않습니다. 사용할 수 있는 스킬과 설명은 [저장소 카탈로그](https://github.com/docker/skills#readme)에서 살펴보세요.

## 문서 둘러보기

- [Docker Skills 설치](install.md): 코딩 에이전트가 지원하는 설치 방법을 선택합니다.
- [스킬 카탈로그](https://github.com/docker/skills#readme): Docker Skills 저장소에서 사용할 수 있는 스킬과 설명을 살펴봅니다.

## 시작하기

1. 에이전트가 지원하는 방법으로 [Docker Skills를 설치](install.md)하고 새 에이전트 세션을 시작합니다.
2. 원하는 결과를 일상적인 언어로 요청합니다. 예를 들어 “이 Dockerfile을 더 작게 만들고 루트가 아닌 사용자로 실행되게 해 줘.”라고 요청합니다.
3. 제안된 변경 사항과 명령을 검토하고, 프로젝트의 테스트를 실행하고, 파괴적인 작업은 승인하기 전에 확인합니다. 스킬은 에이전트를 안내할 뿐 검증을 대체하지 않습니다.

## 에이전트가 스킬을 사용하는 방식

호환되는 에이전트는 요청을 접근할 수 있는 스킬의 설명과 대조한 다음 관련 지침을 로드합니다. 프롬프트에서 스킬 이름을 지정할 필요는 없습니다. 스킬은 언제 어떻게 사용하는지 설명하는 `SKILL.md` 파일이 들어 있는 디렉터리이며, 참고 자료나 에셋이 함께 있을 수도 있습니다. 작업이 여러 Docker 제품에 걸쳐 있으면 에이전트가 둘 이상의 스킬을 사용할 수 있습니다.
