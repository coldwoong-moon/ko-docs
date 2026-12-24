<!-- 원문: https://docs.docker.com/sandboxes-api/sdk/connectivity/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 샌드박스 안의 서비스에 접속하기

샌드박스 안에서 실행 중인 서비스에 접속해야 할 때 포트를 게시합니다. 게시된 포트를 통해 샌드박스 밖에서 서비스에 접속할 수 있게 될 수 있으므로 서비스에 접근 제어를 구성하세요. 대화형 명령의 경우 대신 [터미널에 연결](processes.md#attach-to-a-terminal)할 수 있습니다.

## TCP 포트 게시하기

서비스를 시작하고 샌드박스의 네트워크 인터페이스에서 수신 대기하게 합니다. [로컬 또는 Cloud 클라이언트](../connect.md)로 포트를 게시하고 SDK가 반환한 URL이나 바인딩을 읽습니다.

=== "Go"

    ```go
    port, err := box.CreatePort(ctx, 8080)
    if err != nil {
        return err
    }
    defer box.DeletePort(ctx, 8080)

    fmt.Println(port.URL, port.Bindings)
    ```

    함수가 반환되기 전에 서비스에 연결하세요. 지연된 `DeletePort` 호출은 함수가 종료될 때 포트 게시를 취소합니다. 게시된 포트를 번호로 조회하려면 `box.Port(ctx, 8080)`을 호출합니다. 게시된 모든 포트의 목록을 표시하려면 `box.Ports(ctx, sandbox.ListPortsOptions{})`를 반복합니다.

=== "TypeScript"

    ```typescript
    const port = await sandbox.createPort(8080);

    try {
      console.log(port.url, port.bindings);
      // Connect to the service here.
    } finally {
      await port.delete();
    }
    ```

    `port.delete()`는 포트 게시를 취소하고 서비스는 실행 중인 상태로 둡니다. 게시된 포트를 조회하려면 `await sandbox.port(8080)`을 사용하고, 게시된 모든 포트의 목록을 표시하려면 `sandbox.ports()`를 반복합니다.

HTTP 레퍼런스에서 [엔드포인트 토큰](https://docs.docker.com/reference/api/sandboxes/latest/operations/createEndpointToken/)과 [SSH 인증서](https://docs.docker.com/reference/api/sandboxes/latest/operations/createSshCertificate/)를 다룹니다.
