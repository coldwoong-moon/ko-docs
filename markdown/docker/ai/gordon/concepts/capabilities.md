<!-- 원문: https://docs.docker.com/ai/gordon/concepts/capabilities/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Gordon의 기능

**요구 사항:** Docker Desktop [4.74.0](https://docs.docker.com/desktop/release-notes/#4740) 이상

Gordon은 여러 기능을 결합하여 Docker 워크플로를 처리합니다. 이 페이지에서는 Gordon이 할 수 있는 일과 사용하는 도구를 설명합니다.

## 핵심 기능

Gordon은 다섯 가지 기능을 사용하여 사용자를 대신해 작업을 수행합니다.

- 특정 Docker 작업을 위한 전문 하위 에이전트
- 명령을 실행하기 위한 셸 접근
- 파일을 읽고 쓰기 위한 파일 시스템 접근
- Docker 문서와 모범 사례로 구성된 지식 베이스
- 외부 리소스를 가져오기 위한 웹 접근

## 내부 아키텍처

Gordon은 대부분의 작업을 처리하는 주 에이전트와 특정 워크플로를 위한 전문 하위 에이전트를 사용합니다.

- **주 에이전트**: 모든 Docker 작업, 소프트웨어 개발, 컨테이너화, 일반 개발 작업을 처리합니다.
- **DHI 마이그레이션 하위 에이전트**: Dockerfile을 Docker Hardened Images로 마이그레이션하는 작업을 전문으로 처리합니다.

주 에이전트는 다음을 처리합니다.

- Docker 에셋(Dockerfile, compose.yaml, .dockerignore) 만들기
- 이미지 크기를 줄이고 빌드 성능을 높이도록 Dockerfile 최적화하기
- Docker 명령(ps, logs, exec, build, compose) 실행하기
- 컨테이너 문제 디버깅 및 구성 분석하기
- 여러 프로그래밍 언어로 코드 작성 및 검토하기
- 일반적인 개발 질문과 작업

DHI 마이그레이션을 요청하면 Gordon이 자동으로 DHI 마이그레이션 하위 에이전트에 위임합니다.

## 셸 접근

Gordon은 사용자가 승인한 후 사용자의 환경에서 셸 명령을 실행합니다. 여기에는 Docker CLI 명령, 시스템 유틸리티, 애플리케이션별 도구가 포함됩니다.

Gordon이 실행할 수 있는 명령의 예는 다음과 같습니다.

```console
$ docker ps
$ docker logs container-name
$ docker exec -it container-name bash
$ grep "error" app.log
```

명령은 사용자의 권한으로 실행됩니다. 명시적으로 허용하지 않는 한 Gordon은 `sudo`에 접근할 수 없습니다.

## 파일 시스템 접근

Gordon은 시스템의 파일을 읽고 씁니다. 승인 없이 Dockerfile을 분석하고, 구성 파일을 읽고, 디렉터리를 검색하고, 로그를 파싱할 수 있습니다. 파일을 쓰려면 승인이 필요합니다.

작업 디렉터리는 파일 작업의 기본 컨텍스트를 설정하지만, Gordon은 필요하면 이 디렉터리 밖의 파일에도 접근할 수 있습니다.

## 지식 베이스

Gordon은 검색 증강 생성(retrieval-augmented generation)을 사용하여 Docker 문서, 모범 사례, 문제 해결 절차, 보안 권장 사항에 접근합니다. 이를 통해 Gordon은 질문에 정확히 답하고, 오류를 설명하고, Docker의 지침을 따르는 해결책을 제안할 수 있습니다.

## 웹 접근

Gordon은 외부 웹 리소스를 가져와 오류 메시지, 패키지 버전, 프레임워크 문서를 찾아봅니다. Docker 자체 문서 밖의 컨텍스트가 필요한 문제를 디버깅할 때 도움이 됩니다.

Gordon은 인증이 필요하거나 비공개인 리소스에 접근할 수 없으며, 외부 요청에는 속도 제한이 적용됩니다.

## 다른 도구와 함께 사용하기

Gordon은 Docker 워크플로에 집중하여 범용 AI 코딩 어시스턴트를 보완합니다. 애플리케이션 코드와 리팩터링에는 Cursor나 GitHub Copilot 같은 도구를 사용하고, 컨테이너화, 배포 구성, Docker 작업에는 Gordon을 사용하세요. 함께 사용하면 잘 어울립니다.
