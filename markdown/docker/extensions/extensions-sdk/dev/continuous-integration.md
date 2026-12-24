<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/dev/continuous-integration/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 지속적 통합(CI)

확장의 유효성을 검사하고 제대로 작동하는지 확인할 수 있도록 Extension SDK는 확장의 지속적 통합을 설정하는 데 도움이 되는 도구를 제공합니다.

!!! important "Important"

    [Docker Desktop Action](https://github.com/docker/desktop-action)과 [extension-test-helper 라이브러리](https://www.npmjs.com/package/@docker/extension-test-helper)는 모두 [실험적](../../../release-lifecycle.md#experimental) 기능입니다.

## GitHub Actions로 CI 환경 설정하기

확장을 설치하고 유효성을 검사하려면 Docker Desktop이 필요합니다.
워크플로 파일에 다음을 추가하면 [Docker Desktop Action](https://github.com/docker/desktop-action)을 사용해 GitHub Actions에서 Docker Desktop을 시작할 수 있습니다.

```yaml
steps:
  - id: start_desktop
    uses: docker/desktop-action/start@v0.1.0
```

!!! note "Note"

    이 액션은 현재 GitHub Actions macOS 러너만 지원합니다. 엔드 투 엔드 테스트에 `runs-on: macOS-latest`를 지정해야 합니다.

이 단계가 실행되고 나면 다음 단계에서 Docker Desktop과 Docker CLI를 사용해 확장을 설치하고 테스트합니다.

## Puppeteer로 확장 유효성 검사하기

CI에서 Docker Desktop이 시작되면 Jest와 Puppeteer로 확장을 빌드, 설치하고 유효성을 검사할 수 있습니다.

먼저 테스트에서 확장을 빌드하고 설치하세요.

```ts
import { DesktopUI } from "@docker/extension-test-helper";
import { exec as originalExec } from "child_process";
import * as util from "util";

export const exec = util.promisify(originalExec);

// keep a handle on the app to stop it at the end of tests
let dashboard: DesktopUI;

beforeAll(async () => {
  await exec(`docker build -t my/extension:latest .`, {
    cwd: "my-extension-src-root",
  });

  await exec(`docker extension install -f my/extension:latest`);
});
```

그런 다음 Docker Desktop Dashboard를 열고 확장의 UI에서 몇 가지 테스트를 실행하세요.

```ts
describe("Test my extension", () => {
  test("should be functional", async () => {
    dashboard = await DesktopUI.start();

    const eFrame = await dashboard.navigateToExtension("my/extension");

    // use puppeteer APIs to manipulate the UI, click on buttons, expect visual display and validate your extension
    await eFrame.waitForSelector("#someElementId");
  });
});
```

마지막으로 Docker Desktop Dashboard를 닫고 확장을 제거하세요.

```ts
afterAll(async () => {
  dashboard?.stop();
  await exec(`docker extension uninstall my/extension`);
});
```

## 다음 단계

- [고급 프런트엔드](../build/frontend-extension-tutorial.md) 확장을 빌드합니다.
- 확장 [아키텍처](../architecture/index.md)를 자세히 알아봅니다.
- [확장을 게시](../extensions/index.md)하는 방법을 알아봅니다.
