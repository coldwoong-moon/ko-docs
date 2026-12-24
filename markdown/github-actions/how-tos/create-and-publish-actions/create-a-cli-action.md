<!-- 원문: https://docs.github.com/en/actions/how-tos/create-and-publish-actions/create-a-cli-action | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 서드파티 CLI 액션 만들기

GitHub Actions 러너에 CLI를 설정하는 액션을 개발하는 방법을 알아보세요.

## 소개

사용자가 GitHub Actions 러너의 구성된 CLI 환경을 통해 서버에 액세스할 수 있게 하는 액션을 작성할 수 있습니다.

액션은 다음과 같아야 합니다.

- 사용자가 설치할 CLI의 버전을 간단히 지정할 수 있게 합니다.
- 여러 운영 체제를 지원합니다.
- 실행 시간과 관련 비용을 최소화하도록 효율적으로 실행됩니다.
- GitHub 호스팅 러너와 자체 호스팅 러너 모두에서 작동합니다.
- 가능하면 커뮤니티 도구를 활용합니다.

이 문서에서는 CLI의 특정 버전을 가져와 설치하고, 경로에 추가하고, (선택적으로) 캐시하는 액션을 작성하는 방법을 보여 줍니다. 이러한 유형의 액션(도구를 설정하는 액션)은 흔히 `setup-$TOOL`이라는 이름을 사용합니다.

## 사전 요구 사항

사용자 지정 액션을 작성하는 방법을 이해하고 있어야 합니다. 자세한 내용은 [사용자 지정 액션 관리하기](manage-custom-actions.md)를 참고하세요.

## 예

다음 스크립트는 사용자가 지정한 버전을 입력으로 받아 CLI의 특정 버전을 다운로드하고 압축을 푼 다음 CLI를 경로에 추가하는 방법을 보여 줍니다.

GitHub는 액션을 만드는 데 도움이 되는 패키지 모음인 [`actions/toolkit`](https://github.com/actions/toolkit)을 제공합니다. 이 예에서는 [`actions/core`](https://github.com/actions/toolkit/tree/main/packages/core)와 [`actions/tool-cache`](https://github.com/actions/toolkit/tree/main/packages/tool-cache) 패키지를 사용합니다.

```javascript
const core = require('@actions/core');
const tc = require('@actions/tool-cache');

async function setup() {
  // Get version of tool to be installed
  const version = core.getInput('version');

  // Download the specific version of the tool, e.g. as a tarball
  const pathToTarball = await tc.downloadTool(getDownloadURL());

  // Extract the tarball onto the runner
  const pathToCLI = await tc.extractTar(pathToTarball);

  // Expose the tool by adding it to the PATH
  core.addPath(pathToCLI)
}

module.exports = setup
```

이 스크립트를 사용하려면 `getDownloadURL`을 CLI를 다운로드하는 함수로 바꾸세요. `version` 입력을 받고 이 스크립트를 실행하는 액션 메타데이터 파일(`action.yml`)도 만들어야 합니다. 액션을 만드는 방법에 대한 전체 내용은 [JavaScript 액션 만들기](../../tutorials/create-actions/create-a-javascript-action.md)를 참고하세요.

## 더 읽을거리

이 패턴은 여러 액션에서 사용됩니다. 더 많은 예는 다음을 참고하세요.

- [`ruby/setup-ruby`](https://github.com/ruby/setup-ruby)
- [`google-github-actions/setup-gcloud`](https://github.com/google-github-actions/setup-gcloud)
- [`hashicorp/setup-terraform`](https://github.com/hashicorp/setup-terraform)
