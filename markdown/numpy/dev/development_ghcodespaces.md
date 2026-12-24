<!-- 원문: https://numpy.org/doc/stable/dev/development_ghcodespaces.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy 개발에 GitHub Codespaces 사용하기

문서의 이 절에서는 다음 내용을 안내합니다.

- NumPy 개발 환경으로 GitHub Codespaces 사용하기
- GitHub에서 NumPy 저장소의 개인 포크 만들기
- GitHub Codespaces와 VSCode 데스크톱 애플리케이션 간단히 둘러보기
- GitHub Codespaces에서 NumPy 문서 작업하기

## GitHub Codespaces

[GitHub Codespaces](https://github.com/features/codespaces)는 클라우드 기반 개발 환경을 제공하는 서비스로, 로컬 머신에 아무것도 설치하거나 설정을 걱정할 필요가 없습니다.

## 코드스페이스란?

코드스페이스는 Codespaces의 인스턴스이며, 따라서 클라우드에서 호스팅되는 개발 환경입니다. 각 코드스페이스는 GitHub가 호스팅하는 가상 머신에서 실행됩니다. 필요한 리소스에 따라 사용할 머신 타입을 선택할 수 있습니다. 2코어 프로세서, 4 GB RAM, 32 GB 스토리지부터 시작하는 다양한 타입의 머신을 사용할 수 있습니다. 브라우저, Visual Studio Code, JetBrains Gateway 애플리케이션 또는 GitHub CLI를 사용해 코드스페이스에 연결할 수 있습니다.

## NumPy 저장소 포크하기

기여자로서 NumPy 코드베이스에서 작업하는 가장 좋은 방법은 먼저 저장소의 포크를 만드는 것입니다.

1. [NumPy repository on GitHub](https://github.com/NumPy/NumPy)로 이동해 [create your own fork](https://help.github.com/en/articles/fork-a-repo)를 진행하세요.
2. 자신의 포크로 이동하세요. 포크의 URL은 <https://github.com/inessapawson/numpy> 와 같으며, `inessapawson` 자리에 자신의 GitHub 사용자 이름이 들어갑니다.

## GitHub Codespaces 시작하기

저장소 홈페이지의 녹색 “<> Code” 버튼에서 “Codespaces”를 선택하거나 이 링크 [open](https://github.com/codespaces/new?hide_repo_select=true&ref=main&repo=908607)을 클릭해 코드스페이스를 만들 수 있습니다.

## 작업 공간 간단히 둘러보기

원하는 도구를 사용해 코드스페이스에서 코드를 개발할 수 있습니다.

- GitHub CLI로 시작한 SSH 연결을 통한 명령 셸._
- JetBrains Gateway를 통한 JetBrains IDE 중 하나._
- Visual Studio Code 데스크톱 애플리케이션._
- 브라우저 기반 버전의 Visual Studio Code._

이 빠른 시작에서는 VSCode 데스크톱 애플리케이션을 편집기로 사용합니다. 사용해 본 적이 없다면 시작하기 [VSCode docs](https://code.visualstudio.com/docs/getstarted/tips-and-tricks)를 참고해 이 도구에 익숙해지세요.

작업 공간은 아래 이미지와 비슷하게 보일 것입니다.

## GitHub Codespaces를 사용한 개발 작업 흐름

이 문서의 [개발 작업 흐름](development_workflow.md#development-workflow) 절에는 NumPy 개발 작업 흐름에 관한 정보가 있습니다. 기여 작업을 시작하기 전에 꼭 확인하세요.

## NumPy 문서 렌더링하기

Sphinx로 문서를 렌더링하는 방법에 대한 자세한 문서는 [NumPy API와 레퍼런스 문서 빌드하기](howto_build_docs.md#howto-build-docs) 절에서 찾을 수 있습니다.

문서는 코드스페이스를 초기화하는 동안 미리 빌드됩니다. 따라서 이 작업이 끝나면 GitHub Codespaces에서 문서를 렌더링하는 두 가지 주요 방법이 있습니다.

## FAQ와 문제 해결

**코드스페이스를 사용하지 않으면 얼마나 오래 활성 상태로 유지되나요?** 상호 작용 없이 코드스페이스를 실행 상태로 두거나 명시적으로 중지하지 않고 코드스페이스를 나가면, 기본적으로 30분 동안 활동이 없을 때 코드스페이스가 타임아웃됩니다. 새로 만드는 코드스페이스의 타임아웃 기간을 사용자 정의할 수 있습니다.

**이전 코드스페이스로 돌아갈 수 있나요?** 코드스페이스의 수명 주기는 코드스페이스를 만들 때 시작해 삭제할 때 끝납니다. 실행 중인 프로세스에 영향을 주지 않고 활성 코드스페이스의 연결을 끊었다가 다시 연결할 수 있습니다. 프로젝트에 적용한 변경을 잃지 않고 코드스페이스를 중지했다가 다시 시작할 수 있습니다.
