<!-- 원문: https://docs.docker.com/ai/gordon/use-cases/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Gordon 사용 사례와 예시

**요구 사항:** Docker Desktop [4.74.0](https://docs.docker.com/desktop/release-notes/#4740) 이상

Gordon은 자연스러운 대화를 통해 Docker 워크플로를 처리합니다. Docker Desktop에서는 사이드바에서 자유로운 세션을 열거나, Containers, Images, Builds, Volumes 같은 보기의 상황별 진입점에서 Gordon을 사용할 수 있습니다. 이러한 보기에서 Gordon을 선택하면 보고 있는 항목에 대한 컨텍스트가 미리 로드된 대화가 열립니다. CLI에서도 `docker ai`로 같은 질문을 할 수 있습니다.

## 실패한 컨테이너 디버깅하기

Containers 보기에서 컨테이너가 충돌했거나 예상과 다르게 동작하는 경우입니다. 컨테이너 행에서 Gordon을 열어 해당 컨테이너의 상태와 구성에 관해 질문하세요.

- "이 컨테이너는 왜 종료됐어?"
- "이 컨테이너에 어떤 환경 변수가 설정되어 있어?"
- "이 컨테이너는 얼마나 오래 실행됐어?"
- "이 컨테이너에 어떤 보안 설정이 적용되어 있어?"

CLI에서는 다음과 같습니다.

```console
$ docker ai "why is my postgres container crashing on startup?"
```

## 실패한 빌드 디버깅하기

Builds 보기에서 실패했거나 예상보다 느린 빌드를 보고 있는 경우입니다. 빌드에서 Gordon을 열어 Dockerfile, 빌드 인수, 캐시 동작을 살펴보세요.

- "이 빌드는 왜 실패했어?"
- "이 빌드의 캐시 사용을 어떻게 개선할 수 있어?"
- "어떤 Dockerfile 명령어가 사용됐어?"
- "어떤 빌드 인수가 사용됐어?"

CLI에서는 다음과 같습니다.

```console
$ docker ai "my build is failing at the pip install step, what's wrong?"
```

## 이미지 검사

Images 보기에서 이미지를 실행하기 전에 내용을 파악하거나 기본 이미지를 평가하려는 경우입니다.

- "이 이미지를 CLI에서 어떻게 실행해?"
- "어떤 환경 변수가 구성되어 있어?"
- "어떤 엔트리포인트가 구성되어 있어?"
- "이 이미지의 기본 아키텍처는 뭐야?"
- "이 이미지의 더 가벼운 버전이 있어?"

CLI에서는 다음과 같습니다.

```console
$ docker ai "compare my python:3.12 image to python:3.12-slim"
```

## 볼륨과 리소스 관리하기

Volumes 보기에서는 무엇이 저장되어 있는지, 어떤 컨테이너가 볼륨을 사용하는지, 어떻게 정리하는지 Gordon에게 물어보세요. 어느 보기에서든 Gordon 사이드바를 사용하여 더 넓은 환경을 살펴볼 수 있습니다.

- "어떤 컨테이너가 이 볼륨을 사용하고 있어?"
- "모든 컨테이너와 상태를 보여 줘"
- "Docker가 디스크 공간을 얼마나 사용하고 있어?"
- "이미지를 크기순으로 나열해 줘"

CLI에서는 다음과 같습니다.

```console
$ docker ai "clean up all unused Docker resources"
```

## 빌드 및 컨테이너화

새 프로젝트에서는 Gordon 사이드바에서, 또는 프로젝트 디렉터리에서 `docker ai`로 대화를 시작하세요. Gordon이 작업 디렉터리를 읽고 알맞은 파일을 제안합니다.

- "내 Node.js 앱을 컨테이너화해 줘"
- "내 스택에 맞는 docker-compose를 만들어 줘"
- "Postgres와 Redis가 있는 개발 환경을 설정해 줘"

CLI에서는 다음과 같습니다.

```console
$ cd ~/my-project
$ docker ai "create a Dockerfile for this application"
```

## 개발 및 최적화

기존 Dockerfile이나 서비스 정의를 검토하고 개선해 달라고 Gordon에게 요청하세요. Images 보기(이미 빌드한 이미지의 경우)나 프로젝트 컨텍스트가 있는 Gordon 사이드바에서 시작할 수 있습니다.

- "이 Dockerfile을 최적화해 줘"
- "내 서비스에 상태 확인을 추가해 줘"
- "내 Dockerfile을 더 안전하게 만들어 줘"

CLI에서는 다음과 같습니다.

```console
$ docker ai "rate my Dockerfile and suggest improvements"
```

## Docker 배우기

개념에 관한 질문은 Gordon 사이드바나 CLI를 사용하세요. Gordon은 일반적인 답변이 아니라 사용자의 환경에 근거하여 개념을 설명합니다.

- "Docker 볼륨이 뭐야?"
- "멀티 스테이지 빌드를 설명해 줘"
- "Docker에서 네트워킹은 어떻게 동작해?"

CLI에서는 다음과 같습니다.

```console
$ docker ai "what's the difference between COPY and ADD in a Dockerfile?"
```

## 효과적인 프롬프트 작성하기

구체적으로 작성하세요.

- 관련 컨텍스트를 포함합니다. "데이터베이스"가 아니라 "내 postgres 컨테이너"
- 목표를 명시합니다. "최적화해 줘"가 아니라 "내 빌드를 더 빠르게 해 줘"
- 디버깅할 때는 오류 메시지를 포함합니다.

Gordon은 어떻게 할지보다 무엇을 이루고 싶은지 설명할 때 가장 잘 동작합니다. 대화 전체에서 컨텍스트를 유지하므로 같은 말을 반복하지 않고도 추가로 설명하거나 관련 질문을 할 수 있습니다.

### 작업 디렉터리 컨텍스트

CLI에서 `docker ai`를 사용할 때 Gordon은 현재 작업 디렉터리를 파일 작업의 기본 컨텍스트로 사용합니다. 올바른 파일에 접근할 수 있도록 Gordon을 시작하기 전에 프로젝트 디렉터리로 이동하세요.

```console
$ cd ~/my-project
$ docker ai "review my Dockerfile"
```

`-C` 플래그로 작업 디렉터리를 재정의할 수도 있습니다. 자세한 내용은 [CLI로 Gordon 사용하기](how-to/cli.md#working-directory)를 참고하세요.
