<!-- 원문: https://docs.docker.com/sandboxes-api/sdk/operations/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 배포 기능과 비동기 작업

데몬이나 Cloud 배포가 어떤 동작을 지원하는지 확인하고, 샌드박스 생성처럼 오래 걸리는 변경을 추적합니다.

## 배포가 제공하는 기능 확인하기

[로컬 또는 Cloud 클라이언트](../connect.md)로 기능 문서를 가져옵니다. `served: true`인 동작을 사용할 수 있습니다. 이 문서에는 지원되는 입력과 제한도 나열됩니다. 여기서 다루는 동작은 백그라운드 프로세스의 출력 읽기입니다.

=== "Go"

    ```go
    features, err := client.Features.Get(ctx)
    if err != nil {
        return err
    }
    fmt.Println(features.Actions["process.get_output"].Served)
    ```

=== "TypeScript"

    ```typescript
    const features = await client.features.get();

    if (!features.actions["process.get_output"]?.served) {
      throw new Error("This deployment doesn't support reading process output");
    }
    ```

SDK는 지원이 필요한 동작에 대해 공표된 지원 여부를 확인합니다. 요청할 때는 계정 권한도 그대로 적용됩니다.

## 변경 작업이 끝나기를 기다리기

샌드박스 ID는 샌드박스를 식별합니다. 작업 ID는 그 샌드박스의 생성처럼 특정한 변경을 식별합니다. SDK의 블로킹 수명 주기 메서드는 폴링을 대신 수행합니다. 생성이 아직 진행 중일 때 샌드박스 ID가 필요하면 작업을 시작한 다음 별도로 기다리세요.

=== "Go"

    ```go
    op, err := client.Sandboxes.BeginCreate(ctx)
    if err != nil {
        return err
    }
    fmt.Println(op.ResourceID())

    box, err := op.Wait(ctx)
    if err != nil {
        return err
    }
    fmt.Println(box.Status())
    ```

=== "TypeScript"

    ```typescript
    const operation = await client.sandboxes.beginCreate();
    console.log("Sandbox ID:", operation.resourceId);

    const sandbox = await operation.wait();
    console.log(sandbox.status);
    ```

    API가 작업 실패를 보고하면 `operation.wait()`에서 `OperationError`가 발생합니다.

대기를 취소했다면 Go에서는 새 컨텍스트로, TypeScript에서는 새 `AbortSignal`로 다시 호출하세요. API가 생성 요청을 수락한 경우 정리할 수 있도록 샌드박스 ID를 보관하세요.

조건부 업데이트와 결과가 불확실한 요청은 [문제 해결](../troubleshooting.md)을 참고하세요.
