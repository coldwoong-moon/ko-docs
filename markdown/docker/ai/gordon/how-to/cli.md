<!-- 원문: https://docs.docker.com/ai/gordon/how-to/cli/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CLI로 Gordon 사용하기

**요구 사항:** Docker Desktop [4.74.0](https://docs.docker.com/desktop/release-notes/#4740) 이상

`docker ai` 명령은 Gordon의 터미널 사용자 인터페이스(TUI)를 제공하여 AI 지원을 터미널에 직접 통합합니다.

## 기본 사용법

대화형 TUI를 실행합니다.

```console
$ docker ai
```

Gordon의 터미널 인터페이스가 열리며, 여기서 프롬프트를 입력하고, 작업을 승인하고, 전체 컨텍스트를 유지한 채 대화를 이어 갈 수 있습니다.

<script src="https://asciinema.org/a/9kvZFH9LO9ZVDpwS.js" id="asciicast-9kvZFH9LO9ZVDpwS" async="true"></script>

프롬프트를 인수로 직접 전달합니다.

```console
$ docker ai "list my running containers"
```

`/exit` 또는 <kbd>Ctrl+C</kbd>로 TUI를 종료합니다.

## 작업 디렉터리

작업 디렉터리는 Gordon 파일 작업의 기본 컨텍스트를 설정합니다.

Gordon은 현재 셸 디렉터리를 작업 디렉터리로 사용합니다.

```console
$ cd ~/my-project
$ docker ai
```

`-C` 또는 `--working-dir`로 재정의합니다.

```console
$ docker ai -C ~/different-project
```

## Gordon 비활성화하기

Gordon CLI는 Docker Desktop의 일부입니다. 비활성화하려면 Docker Desktop의 Settings에서 Gordon을 비활성화하세요.

1. Docker Desktop의 Settings를 엽니다.
2. **AI** 섹션으로 이동합니다.
3. **Enable Gordon** 옵션을 선택 해제합니다.
4. **Apply**를 선택합니다.

## 명령

`docker ai` 명령에는 여러 하위 명령이 있습니다.

대화형 모드(기본값):

```console
$ docker ai
```

대화식 상호 작용을 위한 TUI를 엽니다.

버전:

```console
$ docker ai version
```

Gordon 버전을 표시합니다.

피드백:

```console
$ docker ai feedback
```

브라우저에서 피드백 양식을 엽니다.
