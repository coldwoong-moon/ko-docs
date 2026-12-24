<!-- 원문: https://anyio.readthedocs.io/en/stable/contributing.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# AnyIO에 기여하기

AnyIO에 수정이나 기능을 기여하려면 다음 지침을 따라 주세요.

메인 AnyIO 코드 베이스에 풀 리퀘스트를 만들면, Github가 수정된 코드에 대해 AnyIO 테스트 스위트를 실행합니다. 풀 리퀘스트를 만들기 전에 수정된 코드가 로컬에서 테스트를 통과하는지 확인해야 합니다. 이를 위해 [tox](https://tox.wiki/en/latest/installation.html)를 사용하는 것이 좋습니다. 기본 tox 실행은 먼저 `pre-commit`을 실행한 다음 실제 테스트 스위트를 실행합니다. 모든 환경에서 검사를 병렬로 실행하려면 `tox -p`로 tox를 호출하세요.

문서를 빌드하려면 `tox -e docs`를 실행하세요. 그러면 서식이 지정된 HTML 문서를 볼 수 있는 `build`라는 디렉터리가 생성됩니다.

AnyIO는 [pre-commit](https://pre-commit.com/#installation)을 사용하여 여러 코드 스타일/품질 검사를 수행합니다. 변경 사항이 GitHub에서 같은 검사를 통과하도록, 저장소의 로컬 클론에서 (`pre-commit install`을 사용하여) [pre-commit](https://pre-commit.com/#installation)을 활성화하는 것이 좋습니다.

## Github에서 풀 리퀘스트 만들기

변경 사항을 메인 코드 베이스에 병합하려면 Github 계정이 필요합니다.

1. (아직 자신의 포크가 없다면) [main AnyIO repository](https://github.com/agronholm/anyio)로 이동하여 오른쪽 위 모서리 근처의 “Fork”를 클릭하여 저장소를 포크합니다.
2. `git clone git@github.com/yourusername/anyio`로 포크한 저장소를 로컬 머신에 클론합니다.
3. `git checkout -b myfixname`처럼 풀 리퀘스트를 위한 브랜치를 만듭니다
4. 코드 베이스에 원하는 변경을 합니다.
5. 변경 사항을 로컬에서 커밋합니다. 변경 사항이 기존 이슈를 닫는다면, 커밋 메시지에 `Fixes XXX.` 또는 `Closes XXX.`라는 텍스트를 추가합니다(여기서 XXX는 이슈 번호입니다).
6. 변경 세트를 포크한 저장소에 푸시합니다(`git push`)
7. (포크가 아닌) 원본 저장소의 Pull requests 페이지로 이동하여 “New pull request”를 클릭합니다
8. “compare across forks”라는 텍스트를 클릭합니다.
9. 자신의 포크를 head 저장소로 선택한 다음 올바른 브랜치 이름을 선택합니다.
10. “Create pull request”를 클릭합니다.

문제가 있으면 opensource.com의 [pull request making guide](https://opensource.com/article/19/7/create-pull-request-github)를 참조하세요.

## 릴리스 만들기

릴리스는 저장소 소유자만 만들 수 있습니다. 쓰기 권한이 있는 협력자라면 누구나 릴리스 워크플로를 시작할 수 있지만, `release` 환경에서 실행되는 모든 작업은 소유자가 승인할 때까지 기다립니다. 이는 또한 릴리스 커밋을 푸시하고 PyPI에 게시하는 데 사용되는 자격 증명을 승인 전까지 접근할 수 없게 합니다.

변경 이력은 릴리스의 일부로 [Towncrier](https://towncrier.readthedocs.io/)를 사용하여 `changelog.d/`의 뉴스 조각에서 생성됩니다. 보류 중인 변경 사항은 최신 문서의 버전 이력에 있는 `UNRELEASED` 섹션에서 미리 볼 수 있습니다.

릴리스를 만들려면:

1. `gh workflow run release.yml`로, 또는 Actions 탭의 “Release a new version” 워크플로에서 “Run workflow”를 통해 릴리스 워크플로를 시작합니다. 명시적인 버전이 없으면, 뉴스 조각을 기반으로 최신 릴리스의 버전이 올라갑니다:

   - 하위 호환되지 않는 변경 사항이 있으면(`breaking`) 메이저 버전
   - 새 기능이 있으면(`added`) 마이너 버전
   - 그렇지 않으면 패치 버전

   사전 릴리스 같은 특정 버전을 릴리스하려면 명시적으로 전달하세요: `gh workflow run release.yml -f version=4.16.0rc1`. 사전 릴리스는 뉴스 조각을 유지하므로, 최종 릴리스에는 이전 릴리스 이후의 모든 변경 사항이 나열됩니다.
2. `release` 환경에 대한 배포를 승인합니다. 그러면 워크플로가 풀 리퀘스트 작성자를 표기하고, 변경 이력을 생성하고, 뉴스 조각을 제거하고, 결과를 커밋한 다음 새 버전으로 태그합니다.
3. 푸시된 태그는 “Publish packages to PyPI” 워크플로를 트리거합니다. 배포를 승인하면 패키지가 PyPI에 업로드되고 변경 이력의 릴리스 노트로 GitHub 릴리스가 생성됩니다.

버전 태그를 직접 푸시하지 마세요. 게시 워크플로는 버전 이력에 항목이 없는 버전의 게시를 거부합니다.

일시적인 문제로 릴리스가 실패한 경우:

- 릴리스 워크플로가 실패했다면 다시 실행하세요. 성공하지 않는 한 저장소에 아무 작업도 하지 않으며, 이미 태그된 버전에 대해서는 실행을 거부합니다.
- 게시 워크플로가 실패했다면, `gh run rerun <run id> --failed`로 실패한 작업을 다시 실행하세요. 트리거된 적이 없거나 실행이 너무 오래되어 다시 실행할 수 없다면, `gh workflow run publish.yml --ref <version>`으로 기존 태그에 대해 시작하세요.

릴리스 자체에 문제가 발생했다면, 태그를 이동하거나 삭제하는 대신 새 릴리스(예: `4.16.0.post1`)를 만드세요.
