<!-- 원문: https://docs.docker.com/sandboxes-api/sdk/secrets/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시크릿과 워크로드 자격 증명

키트가 선언한 서비스에 시크릿을 바인딩해 워크로드에 필요한 자격 증명을 제공합니다. 샌드박스는 시작할 때 자격 증명을 받습니다. 키트가 어떤 서비스 이름을 선언하는지 확인하려면 [키트를 확인](environments.md#preview-a-composition)하세요.

시크릿을 재사용하거나 샌드박스와 별도로 관리해야 한다면 저장하세요. 지원되는 경우 샌드박스에 속하며 샌드박스와 함께 삭제되는 인라인 시크릿을 연결할 수 있습니다.

## 토큰 저장하고 바인딩하기

GitHub CLI 믹스인은 `github`라는 이름의 서비스를 선언합니다. 해당 서비스의 시크릿이 이미 있으면 다른 이름으로 시크릿을 하나 더 만들더라도 `409 Conflict`가 반환될 수 있습니다. 기존 시크릿 ID를 재사용하거나, 지원되는 경우 SDK가 기본 시크릿을 바인딩하도록 자격 증명을 생략하세요.

시크릿을 만들어야 한다면 GitHub 토큰을 `GH_TOKEN`으로 내보내고 고유한 시크릿 이름을 선택하세요. 이 예제는 시크릿을 만들고 샌드박스를 만들 때 그 ID를 전달합니다.

=== "Go"

    ```go
    secret, err := client.Secrets.Create(ctx, "github-token",
        sandbox.TokenMaterial("github", os.Getenv("GH_TOKEN")),
    )
    if err != nil {
        return err
    }
    box, err := client.Sandboxes.Create(ctx,
        sandbox.WithSpecKit("sbx/claude"),
        sandbox.WithSpecKit("sbx/github-cli"),
        sandbox.WithSpecCredential("github", secret.ID()),
    )
    if err != nil {
        return err
    }
    fmt.Println(box.ID())
    ```

=== "TypeScript"

    ```typescript
    import { tokenMaterial } from "@docker/sandbox-sdk";

    const token = process.env.GH_TOKEN;

    if (!token) {
      throw new Error("Set GH_TOKEN");
    }

    const secret = await client.secrets.create(
      "github-token",
      tokenMaterial("github", token),
    );
    console.log("Secret ID:", secret.id);

    const sandbox = await client.sandboxes.create({
      kits: ["sbx/claude", "sbx/github-cli"],
      credentials: [{ service: "github", secretId: secret.id }],
    });
    console.log("Sandbox ID:", sandbox.id);
    ```

샌드박스 생성에 실패하면 재시도할 때 저장된 시크릿 ID를 사용하세요.

자격 증명을 생략하면 배포가 자동 바인딩을 지원하는 경우 SDK가 계정에서 일치하는 기본 시크릿을 바인딩합니다.

=== "Go"

    자동 바인딩을 건너뛰려면 `sandbox.WithoutSpecAutomaticBinding()`을 전달합니다. 인라인 토큰에는 `WithSpecInlineSecret`과 `InlineToken`을 사용합니다.

=== "TypeScript"

    자동 바인딩을 건너뛰려면 `automaticBinding: false`를 설정합니다. 인라인 토큰을 사용하려면 `inlineToken`을 `@docker/sandbox-sdk`에서 임포트하고 `credentials: [{ service: "github", secret: inlineToken(token) }]`을 전달합니다.

인라인 시크릿을 사용하기 전에 [배포 지원 여부를 확인](operations.md#check-what-your-deployment-serves)하세요.

저장된 시크릿이나 인라인 시크릿을 하나라도 바인딩하면 샌드박스 전체에서 자동 바인딩이 비활성화됩니다. 위 예제에서 SDK는 GitHub 토큰만 바인딩합니다. 다른 서비스에 자격 증명이 필요하면 그것도 명시적으로 바인딩하세요.

## 시크릿이 도달할 수 있는 도메인 승인하기

승인된 도메인을 관리하기 전에 배포가 `secretapproveddomain.get`과 `secretapproveddomain.replace`를 모두 [제공하는지 확인](operations.md#check-what-your-deployment-serves)하세요. 지원 여부는 로컬 데몬과 Cloud 간에 다를 수 있습니다.

키트는 바인딩된 자격 증명을 보내는 위치를 선언합니다. 런타임은 샌드박스를 만들 때 해당 도메인을 확인합니다. 도메인에 승인이 필요하면 Go는 `sandbox.ErrBindingApprovalRequired`와 일치하는 오류를 반환합니다. TypeScript에서는 `SandboxApiError.reason`이 `BINDING_APPROVAL_REQUIRED`인지 확인하세요. 오류에는 키트, 서비스, 검토할 도메인의 이름이 표시됩니다.

승인하기 전에 도메인을 검토하세요. 예를 들어 키트가 토큰을 `ghe.example.com`으로 보낸다면 그 도메인을 시크릿에 추가하고 생성 요청을 재시도합니다.

=== "Go"

    ```go
    approved, err := client.Secrets.ApproveDomains(ctx, secret.ID(), "ghe.example.com")
    if err != nil {
        return err
    }
    fmt.Println(approved.Domains)
    ```

=== "TypeScript"

    ```typescript
    const approved = await client.secrets.approveDomains(secret.id, [
      "ghe.example.com",
    ]);
    console.log(approved.domains);
    ```

키트가 선언한 소문자 도메인이나 패턴을 정확히 그대로 사용하세요.

=== "Go"

    목록은 `client.Secrets.ApprovedDomains`로 읽습니다. 항목을 제거하려면 나머지 항목을 `client.Secrets.ReplaceApprovedDomains`에 전달합니다.

=== "TypeScript"

    목록은 `await client.secrets.approvedDomains(secret.id)`로 읽습니다. 항목을 제거하려면 나머지 항목을 `await client.secrets.replaceApprovedDomains(secret.id, domains)`에 전달합니다.

HTTP에서는 [승인된 도메인 가져오기](https://docs.docker.com/reference/api/sandboxes/latest/operations/getSecretApprovedDomains/) 또는 [승인된 도메인 교체하기](https://docs.docker.com/reference/api/sandboxes/latest/operations/replaceSecretApprovedDomains/)를 사용하세요.

## 자격 증명 교체 또는 제거하기

시크릿 ID를 사용해 메타데이터를 읽습니다. 토큰은 조회할 수 없습니다.

저장된 시크릿을 그 자리에서 교체하는 기능은 Cloud 샌드박스에서만 지원됩니다. GitHub 토큰을 교체하려면 `GH_TOKEN`을 새 값으로 설정하고 [Cloud 클라이언트](../authentication.md#sdk)를 사용해 시크릿 핸들을 가져옵니다. 토큰을 교체해도 시크릿의 ID와 이름은 유지됩니다.

=== "Go"

    ```go
    secret, err := client.Secrets.Get(ctx, id)
    if err != nil {
        return err
    }
    token := os.Getenv("GH_TOKEN")
    if token == "" {
        return errors.New("set GH_TOKEN before rotating the secret")
    }
    return secret.Replace(ctx, sandbox.TokenMaterial("github", token))
    ```

=== "TypeScript"

    ```typescript
    import { tokenMaterial } from "@docker/sandbox-sdk";

    const token = process.env.GH_TOKEN;

    if (!token) {
      throw new Error("Set GH_TOKEN");
    }

    const secret = await client.secrets.get(secretId);
    await secret.replace(tokenMaterial("github", token));
    ```

시크릿이 필요한 워크로드가 없으면 [배포가 삭제를 지원](../cloud-vs-local.md#check-your-target)하는 경우 Go에서는 `secret.Delete(ctx)`를, TypeScript에서는 `await secret.delete()`를 호출하세요.
