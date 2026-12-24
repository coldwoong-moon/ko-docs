<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/dev/api/docker/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker

## Docker 객체

▸ **listContainers**(`options?`): `Promise`<`unknown`\>

컨테이너 목록을 가져오려면 다음과 같이 합니다.

```typescript
const containers = await ddClient.docker.listContainers();
```

▸ **listImages**(`options?`): `Promise`<`unknown`\>

로컬 컨테이너 이미지 목록을 가져오려면 다음과 같이 합니다.

```typescript
const images = await ddClient.docker.listImages();
```

이 메서드들에 대한 자세한 내용은 [Docker API 레퍼런스](https://docs.docker.com/reference/api/extensions-sdk/Docker/)를 참고하세요.

> 사용 중단된 Docker 객체 접근
>
> 아래 메서드들은 사용 중단되었으며 향후 버전에서 제거될 예정입니다. 위에 명시된 메서드를 사용하세요.

```typescript
const containers = await window.ddClient.listContainers();

const images = await window.ddClient.listImages();
```

## Docker 명령

확장은 `docker` 명령줄을 직접 실행할 수도 있습니다.

▸ **exec**(`cmd`, `args`): `Promise`<[`ExecResult`](https://docs.docker.com/reference/api/extensions-sdk/ExecResult/)\>

```typescript
const result = await ddClient.docker.cli.exec("info", [
  "--format",
  '"{{ json . }}"',
]);
```

결과에는 실행된 명령의 표준 출력과 표준 오류가 모두 포함됩니다.

```json
{
  "stderr": "...",
  "stdout": "..."
}
```

이 예제에서 명령 출력은 JSON입니다.
편의를 위해 명령 결과 객체에는 출력을 쉽게 파싱하는 메서드도 있습니다.

- `result.lines(): string[]`는 출력 줄을 나눕니다.
- `result.parseJsonObject(): any`는 올바른 형식의 json 출력을 파싱합니다.
- `result.parseJsonLines(): any[]`는 각 출력 줄을 json 객체로 파싱합니다.

▸ **exec**(`cmd`, `args`, `options`): `void`

위 명령은 Docker 명령 실행 결과로 나오는 출력을 스트리밍합니다.
출력을 스트림으로 받아야 하거나 명령의 출력이 너무 긴 경우에 유용합니다.

```typescript
await ddClient.docker.cli.exec("logs", ["-f", "..."], {
  stream: {
    onOutput(data) {
      if (data.stdout) {
        console.error(data.stdout);
      } else {
        console.log(data.stderr);
      }
    },
    onError(error) {
      console.error(error);
    },
    onClose(exitCode) {
      console.log("onClose with exit code " + exitCode);
    },
    splitOutputLines: true,
  },
});
```

확장이 만든 자식 프로세스는 Docker Desktop의 대시보드를 닫거나 확장 UI를 종료하면 자동으로 종료됩니다(`SIGTERM`).
필요한 경우 `exec(streamOptions)` 호출의 결과를 사용해 프로세스를 종료(`SIGTERM`)할 수도 있습니다.

```typescript
const logListener = await ddClient.docker.cli.exec("logs", ["-f", "..."], {
  stream: {
    // ...
  },
});

// when done listening to logs or before starting a new one, kill the process
logListener.close();
```

이 `exec(streamOptions)` API는 docker 이벤트를 수신하는 데도 사용할 수 있습니다.

```typescript
await ddClient.docker.cli.exec(
  "events",
  ["--format", "{{ json . }}", "--filter", "container=my-container"],
  {
    stream: {
      onOutput(data) {
        if (data.stdout) {
          const event = JSON.parse(data.stdout);
          console.log(event);
        } else {
          console.log(data.stderr);
        }
      },
      onClose(exitCode) {
        console.log("onClose with exit code " + exitCode);
      },
      splitOutputLines: true,
    },
  }
);
```

!!! note "Note"

    이를 사용해 한 번의 `exec()` 호출에서 명령을 연결할 수는 없습니다(`docker kill $(docker ps -q)`처럼 쓰거나 명령 사이에 파이프를 사용하는 경우 등).

    각 명령마다 `exec()`를 호출하고, 필요하면 결과를 파싱해 다음 명령에 매개변수로 전달해야 합니다.

이 메서드들에 대한 자세한 내용은 [Exec API 레퍼런스](https://docs.docker.com/reference/api/extensions-sdk/Exec/)를 참고하세요.

> 사용 중단된 Docker 명령 실행
>
> 이 메서드는 사용 중단되었으며 향후 버전에서 제거될 예정입니다. 바로 아래에 명시된 메서드를 사용하세요.

```typescript
const output = await window.ddClient.execDockerCmd(
  "info",
  "--format",
  '"{{ json . }}"'
);

window.ddClient.spawnDockerCmd("logs", ["-f", "..."], (data, error) => {
  console.log(data.stdout);
});
```
