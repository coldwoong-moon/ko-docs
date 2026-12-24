<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/dev/api/overview/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장 UI API

확장 UI는 샌드박스 환경에서 실행되며 electron 또는 nodejs API에 접근할 수 없습니다.

확장 UI API는 프런트엔드가 다양한 작업을 수행하고 Docker Desktop 대시보드나 기반 시스템과 통신할 수 있는 방법을 제공합니다.

확장 코드에서 모든 API 정의를 사용할 수 있도록 Typescript를 지원하는 JavaScript API 라이브러리가 제공됩니다.

- [@docker/extension-api-client](https://www.npmjs.com/package/@docker/extension-api-client)는 확장 API 진입점 `DockerDesktopClient`에 대한 접근을 제공합니다.
- [@docker/extension-api-client-types](https://www.npmjs.com/package/@docker/extension-api-client-types)를 개발 의존성으로 추가하면 IDE에서 타입 자동 완성을 사용할 수 있습니다.

```Typescript
import { createDockerDesktopClient } from '@docker/extension-api-client';

export function App() {
  // obtain Docker Desktop client
  const ddClient = createDockerDesktopClient();
  // use ddClient to perform extension actions
}
```

`ddClient` 객체는 다양한 API에 대한 접근을 제공합니다.

- [확장 백엔드](backend.md)
- [Docker](docker.md)
- [대시보드](dashboard.md)
- [탐색](dashboard-routes-navigation.md)

[Extensions API 레퍼런스](https://docs.docker.com/reference/api/extensions-sdk/)도 참고하세요.
