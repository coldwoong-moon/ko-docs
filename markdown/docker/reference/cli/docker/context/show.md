<!-- 원문: https://docs.docker.com/reference/cli/docker/context/show/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker context show

| 설명 | 현재 컨텍스트의 이름 출력 |
| - | - |
| **사용법** | `docker context show` |

## 설명

현재 컨텍스트의 이름을 출력합니다. 이 컨텍스트는 `DOCKER_CONTEXT` 환경 변수나 `--context` 전역 옵션으로 설정되었을 수 있습니다.

## 예제

### 현재 컨텍스트 출력하기

다음 예제는 현재 사용 중인 [`docker context`](index.md)를 출력합니다.

```console
$ docker context show'
default
```

예를 들어 이 출력을 사용해 활성 컨텍스트가 표시되도록 셸 프롬프트를 동적으로 변경할 수 있습니다. 아래 예제는 Bash를 셸로 사용할 때 이 출력을 활용하는 방법을 보여 줍니다.

`~/.bashrc`에 현재 컨텍스트를 가져오는 함수를 선언하고, 이 명령을 `PROMPT_COMMAND`로 설정합니다.

```console
function docker_context_prompt() {
        PS1="context: $(docker context show)> "
}

PROMPT_COMMAND=docker_context_prompt
```

`~/.bashrc`를 다시 로드하면 이제 프롬프트에 현재 선택된 `docker context`가 표시됩니다.

```console
$ source ~/.bashrc
context: default> docker context create --docker host=unix:///var/run/docker.sock my-context
my-context
Successfully created context "my-context"
context: default> docker context use my-context
my-context
Current context is now "my-context"
context: my-context> docker context use default
default
Current context is now "default"
context: default>
```
