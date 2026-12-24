<!-- 원문: https://docs.docker.com/reference/build-checks/json-args-recommended/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# JSONArgsRecommended

## 출력

```text
JSON arguments recommended for ENTRYPOINT/CMD to prevent unintended behavior related to OS signals
```

## 설명

`ENTRYPOINT`와 `CMD` 지시어는 모두 인수에 대해 두 가지 다른 문법을 지원합니다.

- 셸 형식: `CMD my-cmd start`
- Exec 형식: `CMD ["my-cmd", "start"]`

셸 형식을 사용하면 실행 파일이 셸의 자식 프로세스로 실행되며, 셸은 시그널을 전달하지 않습니다. 즉 컨테이너에서 실행 중인 프로그램이 `SIGTERM`과 `SIGKILL` 같은 OS 시그널을 감지하고 올바르게 응답할 수 없습니다.

## 예제

❌ 나쁨: `ENTRYPOINT` 명령이 OS 시그널을 받지 못합니다.

```dockerfile
FROM alpine
ENTRYPOINT my-program start
# entrypoint becomes: /bin/sh -c my-program start
```

실행 파일이 OS 시그널을 받을 수 있게 하려면 `CMD`와 `ENTRYPOINT`에 exec 형식을 사용하세요. 그러면 셸 부모 프로세스 없이 실행 파일을 컨테이너의 주 프로세스(`PID 1`)로 실행할 수 있습니다.

✅ 좋음: `ENTRYPOINT`가 OS 시그널을 받습니다.

```dockerfile
FROM alpine
ENTRYPOINT ["my-program", "start"]
# entrypoint becomes: my-program start
```

프로그램을 PID 1로 실행하면 자식 프로세스 회수처럼 Linux에서 PID 1과 연관된 특별한 책임과 동작을 프로그램이 갖게 된다는 점에 유의하세요.

### 우회 방법

그래도 컨테이너를 셸에서 실행하고 싶은 경우가 있을 수 있습니다. exec 형식을 사용하면 변수 확장, 파이프(`|`), 명령 연결(`&&`, `||`, `;`) 같은 셸 기능을 사용할 수 없습니다. 이런 기능을 사용하려면 셸 형식을 사용해야 합니다.

이를 구현하는 몇 가지 방법은 다음과 같습니다. 이 경우에도 실행 파일은 여전히 셸의 자식 프로세스로 실행된다는 점에 유의하세요.

#### 래퍼 스크립트 만들기

시작 명령을 감싸는 엔트리포인트 스크립트를 만들고, JSON 형식의 `ENTRYPOINT` 명령으로 그 스크립트를 실행할 수 있습니다.

✅ 좋음: `ENTRYPOINT`가 JSON 형식을 사용합니다.

```dockerfile
FROM alpine
RUN apk add bash
COPY --chmod=755 <<EOT /entrypoint.sh
#!/usr/bin/env bash
set -e
my-background-process &
my-program start
EOT
ENTRYPOINT ["/entrypoint.sh"]
```

#### 셸을 명시적으로 지정하기

[`SHELL`](../dockerfile.md#shell) Dockerfile 지시어를 사용해 사용할 셸을 명시적으로 지정할 수 있습니다. `SHELL` 지시어를 설정하는 것은 셸 형식 사용이 의도적인 결정임을 나타내므로 경고가 표시되지 않습니다.

✅ 좋음: 셸을 명시적으로 정의했습니다.

```dockerfile
FROM alpine
RUN apk add bash
SHELL ["/bin/bash", "-c"]
ENTRYPOINT echo "hello world"
```
