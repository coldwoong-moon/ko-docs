<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/dev/test-debug/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 테스트 및 디버깅

개발자 경험을 개선하기 위해 Docker Desktop은 확장을 테스트하고 디버깅하는 데 도움이 되는 도구 모음을 제공합니다.

### Chrome DevTools 열기

**Extensions** 탭을 선택할 때 확장의 Chrome DevTools를 열려면 다음을 실행하세요.

```console
$ docker extension dev debug <name-of-your-extensions>
```

이후 확장 탭을 클릭할 때마다 Chrome DevTools도 열립니다. 이 동작을 중지하려면 다음을 실행하세요.

```console
$ docker extension dev reset <name-of-your-extensions>
```

확장이 배포된 후에는 [코나미 코드](https://en.wikipedia.org/wiki/Konami_Code)의 변형을 사용해 UI 확장 부분에서 Chrome DevTools를 열 수도 있습니다. **Extensions** 탭을 선택한 다음 `up, up, down, down, left, right, left, right, p, d, t` 키를 순서대로 누르세요.

### UI를 개발하면서 핫 리로딩 사용하기

UI를 개발하는 동안에는 핫 리로딩을 사용해 확장 전체를 다시 빌드하지 않고 변경 사항을 테스트하면 편리합니다. 이를 위해 `npm start`로 호출하면 [Vite](https://vitejs.dev/)가 시작하는 서버 같은 개발 서버에서 UI를 로드하도록 Docker Desktop을 구성할 수 있습니다.

앱이 기본 포트에서 실행된다고 가정하고, UI 앱을 시작한 다음 아래를 실행하세요.

```console
$ cd ui
$ npm run dev
```

그러면 포트 3000에서 수신 대기하는 개발 서버가 시작됩니다.

이제 Docker Desktop이 이를 프런트엔드 소스로 사용하도록 지정할 수 있습니다. 다른 터미널에서 다음을 실행하세요.

```console
$ docker extension dev ui-source <name-of-your-extensions> http://localhost:3000
```

Docker Desktop 대시보드를 닫았다가 다시 열고 확장으로 이동하세요. 프런트엔드 코드의 모든 변경 사항이 즉시 표시됩니다.

작업이 끝나면 확장 구성을 원래 설정으로 재설정할 수 있습니다. `docker extension dev debug <name-of-your-extensions>`를 사용했다면 Chrome DevTools 열기도 재설정됩니다.

```console
$ docker extension dev reset <name-of-your-extensions>
```

## 확장 컨테이너 표시하기

확장이 Docker Desktop VM에서 컨테이너로 실행되는 하나 이상의 서비스로 구성되어 있다면 Docker Desktop의 대시보드에서 쉽게 접근할 수 있습니다.

1. Docker Desktop에서 **Settings**로 이동합니다.
2. **Extensions** 탭에서 **Show Docker Desktop Extensions system containers** 옵션을 선택합니다. 이제 확장 컨테이너와 로그를 볼 수 있습니다.

## 정리하기

확장을 제거하려면 다음을 실행하세요.

```console
$ docker extension rm <name-of-your-extension>
```

## 다음 단계

- [고급 프런트엔드](../build/frontend-extension-tutorial.md) 확장을 빌드합니다.
- 확장 [아키텍처](../architecture/index.md)를 자세히 알아봅니다.
- [디자인 원칙](../design/design-principles.md)을 살펴봅니다.
- [UI 스타일 가이드라인](../design/index.md)을 살펴봅니다.
- [확장의 CI를 설정](continuous-integration.md)하는 방법을 알아봅니다.
