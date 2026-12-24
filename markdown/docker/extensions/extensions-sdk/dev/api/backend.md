<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/dev/api/backend/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장 백엔드

`ddClient.extension.vm` 객체를 사용하면 확장 메타데이터의 [vm 섹션](../../architecture/metadata.md#vm-section)에 정의된 백엔드와 통신할 수 있습니다.

## get

▸ **get**(`url`): `Promise`<`unknown`\>

백엔드 서비스에 HTTP GET 요청을 수행합니다.

```typescript
ddClient.extension.vm.service
 .get("/some/service")
 .then((value: any) => console.log(value));
```

다른 HTTP 메서드는 [Service API 레퍼런스](https://docs.docker.com/reference/api/extensions-sdk/HttpService/)를 참고하세요.

> 사용 중단된 확장 백엔드 통신
>
> `window.ddClient.backend`를 사용하는 아래 메서드들은 사용 중단되었으며 향후 버전에서 제거될 예정입니다. 위에 명시된 메서드를 사용하세요.

`window.ddClient.backend` 객체를 사용하면 확장 메타데이터의 [vm 섹션](../../architecture/metadata.md#vm-section)에 정의된 백엔드와 통신할 수 있습니다. 클라이언트는 이미 백엔드에 연결되어 있습니다.

사용 예:

```typescript
window.ddClient.backend
  .get("/some/service")
  .then((value: any) => console.log(value));

window.ddClient.backend
  .post("/some/service", { ... })
  .then((value: any) => console.log(value));

window.ddClient.backend
  .put("/some/service", { ... })
  .then((value: any) => console.log(value));

window.ddClient.backend
  .patch("/some/service", { ... })
  .then((value: any) => console.log(value));

window.ddClient.backend
  .delete("/some/service")
  .then((value: any) => console.log(value));

window.ddClient.backend
  .head("/some/service")
  .then((value: any) => console.log(value));

window.ddClient.backend
  .request({ url: "/url", method: "GET", headers: { 'header-key': 'header-value' }, data: { ... }})
  .then((value: any) => console.log(value));
```

## 확장 백엔드 컨테이너에서 명령 실행하기

예를 들어 백엔드 컨테이너 안에서 `ls -l` 명령을 실행하려면 다음과 같이 합니다.

```typescript
await ddClient.extension.vm.cli.exec("ls", ["-l"]);
```

백엔드 컨테이너에서 실행된 명령의 출력을 스트리밍합니다. 예를 들어 백엔드 컨테이너 안에서 `ls -l` 명령을 생성하려면 다음과 같이 합니다.

```typescript
await ddClient.extension.vm.cli.exec("ls", ["-l"], {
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
  },
});
```

자세한 내용은 [Extension VM API 레퍼런스](https://docs.docker.com/reference/api/extensions-sdk/ExtensionVM/)를 참고하세요.

> 사용 중단된 확장 백엔드 명령 실행
>
> 이 메서드는 사용 중단되었으며 향후 버전에서 제거될 예정입니다. 위에 명시된 메서드를 사용하세요.

확장이 백엔드 컨테이너 안에서 실행해야 하는 추가 바이너리와 함께 제공된다면 `execInVMExtension` 함수를 사용할 수 있습니다.

```typescript
const output = await window.ddClient.backend.execInVMExtension(
  `cliShippedInTheVm xxx`
);
console.log(output);
```

## 호스트에서 확장 바이너리 호출하기

호스트에서 바이너리를 호출합니다. 바이너리는 일반적으로 확장 메타데이터의 [host 섹션](../../architecture/metadata.md#host-section)을 사용해 확장과 함께 제공됩니다. 확장은 사용자 접근 권한으로 실행되며, 이 API는 확장 메타데이터의 [host 섹션](../../architecture/metadata.md#host-section)에 나열된 바이너리로 제한되지 않습니다(일부 확장은 사용자 상호 작용 중에 소프트웨어를 설치하고, 확장 메타데이터에 나열되지 않았더라도 새로 설치된 바이너리를 호출할 수 있습니다).

예를 들어 함께 제공된 바이너리의 `kubectl -h` 명령을 호스트에서 실행하려면 다음과 같이 합니다.

```typescript
await ddClient.extension.host.cli.exec("kubectl", ["-h"]);
```

`kubectl` 바이너리가 확장의 일부로 제공되는 한, 호스트에서 `kubectl -h` 명령을 생성하고 출력 스트림을 받을 수 있습니다.

```typescript
await ddClient.extension.host.cli.exec("kubectl", ["-h"], {
  stream: {
    onOutput(data: { stdout: string } | { stderr: string }): void {
      if (data.stdout) {
        console.error(data.stdout);
      } else {
        console.log(data.stderr);
      }
    },
    onError(error: any): void {
      console.error(error);
    },
    onClose(exitCode: number): void {
      console.log("onClose with exit code " + exitCode);
    },
  },
});
```

백엔드 컨테이너나 호스트에서 실행된 명령의 출력을 스트리밍할 수 있습니다.

자세한 내용은 [Extension Host API 레퍼런스](https://docs.docker.com/reference/api/extensions-sdk/ExtensionHost/)를 참고하세요.

> 사용 중단된 확장 바이너리 호출
>
> 이 메서드는 사용 중단되었으며 향후 버전에서 제거될 예정입니다. 위에 명시된 메서드를 사용하세요.

호스트에서 명령을 실행하려면 다음과 같이 합니다.

```typescript
window.ddClient.execHostCmd(`cliShippedOnHost xxx`).then((cmdResult: any) => {
  console.log(cmdResult);
});
```

백엔드 컨테이너나 호스트에서 실행된 명령의 출력을 스트리밍하려면 다음과 같이 합니다.

```typescript
window.ddClient.spawnHostCmd(
  `cliShippedOnHost`,
  [`arg1`, `arg2`],
  (data: any, err: any) => {
    console.log(data.stdout, data.stderr);
    // Once the command exits we get the status code
    if (data.code) {
      console.log(data.code);
    }
  }
);
```

!!! note "Note"

    이를 사용해 한 번의 `exec()` 호출에서 명령을 연결할 수는 없습니다(`cmd1 $(cmd2)`처럼 쓰거나 명령 사이에 파이프를 사용하는 경우 등).

    각 명령마다 `exec()`를 호출하고, 필요하면 결과를 파싱해 다음 명령에 매개변수로 전달해야 합니다.
