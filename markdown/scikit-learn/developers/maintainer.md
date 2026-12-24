<!-- 원문: https://scikit-learn.org/stable/developers/maintainer.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 메인테이너 정보

## 릴리스

이 절은 주/부 릴리스, 릴리스 후보(RC), 버그 수정 릴리스를 준비하는 일에 관한 것입니다. 버전 체계와 여러 릴리스 유형의 표시는 [PEP440](https://www.python.org/dev/peps/pep-0440/)을 따릅니다. “major.minor.micro” 체계를 따르는 것이 관례이지만, 실제로 주 릴리스와 부 릴리스 사이에 근본적인 차이는 없으며 마이크로 릴리스는 버그 수정 릴리스입니다.

다음 릴리스 일정을 채택했습니다.

- 주/부 릴리스는 6개월마다, 보통 5월과 11월에 합니다. 이 릴리스에는 `X.Y.0` 번호가 붙으며, 그 전에 하나 이상의 릴리스 후보 `X.Y.0rcN`이 나옵니다.
- 버그 수정 릴리스는 주/부 릴리스 사이에 필요에 따라 하며, 마지막 안정 버전에만 적용됩니다. 이 릴리스에는 `X.Y.Z` 번호가 붙습니다.

준비

- 마일스톤에 태그된 모든 차단 이슈가 해결되었고, 마일스톤에 태그된 다른 이슈는 미룰 수 있는지 확인합니다.
- 해당 릴리스에 태그된 사용 중단, FIXME, TODO가 처리되었는지 확인합니다.
- 의존성의 최소 지원 버전을 올렸는지 확인합니다. 자세한 내용은 [의존성의 최소 버전을 올리는 지침](#bumping-dependencies-guideline)을 참고하세요.
- 주/부 최종 릴리스의 경우 *릴리스 하이라이트* 페이지가 실행 가능한 예제로 작성되었는지 확인하고, HTML 렌더링이 올바르게 보이는지 점검합니다. scikit-learn 새 버전의 새로운 기능(what’s new) 파일에서 이 페이지로 링크해야 합니다.

권한

- 릴리스 관리자가 `pypi.org`와 `test.pypi.org`에 (전용 Github Actions 워크플로를 수동으로 트리거해) 게시할 수 있으려면 **릴리스 팀** 구성원, 즉 [scikit-learn/scikit-learn-release](https://github.com/scikit-learn/scikit-learn-release) 저장소의 **메인테이너** 여야 합니다.
- 릴리스 관리자가 `conda-forge`에 게시할 수 있으려면 <https://github.com/conda-forge/scikit-learn-feedstock> 저장소의 **메인테이너** 여야 합니다. 첫 번째 릴리스 풀 리퀘스트에서 `recipe/recipe.yaml` 파일을 편집해 변경할 수 있습니다.

### 참조 단계

주/부 RC
주/부 최종
버그 수정

`1.11.0rc1` 릴리스를 준비한다고 가정합니다.

첫 번째 RC는 이상적으로 **기능 동결** 로 간주됩니다. 이후의 각 릴리스 후보와 그 뒤의 최종 릴리스에는 사소한 문서 변경과 버그 수정만 포함해야 합니다. 주요 개선이나 새 기능은 제외해야 합니다.

- 주 저장소에 직접 릴리스 브랜치 `1.11.X`를 만듭니다. 여기서 `X`는 **자리표시자가 아니라** 실제 문자 X입니다. `1.11`의 최종 릴리스와 이후 버그 수정 릴리스의 개발도 서로 다른 태그로 이 브랜치에서 이루어져야 합니다.

  ```console
  $ git fetch upstream main
  $ git checkout upstream/main
  $ git checkout -b 1.11.X
  $ git push --set-upstream upstream 1.11.X
  ```
- `1.11.X` 브랜치를 대상으로 하는 PR을 만듭니다. 진행 상황을 추적하기 위해 다음 릴리스 체크리스트를 이 PR의 설명에 복사합니다.

  ```markdown
  * [ ] Update the sklearn dev0 version in main branch
  * [ ] Set the version number in the release branch
  * [ ] Set an upper bound on build dependencies in the release branch
  * [ ] Generate the changelog in the release branch
  * [ ] Check that the wheels for the release can be built successfully
  * [ ] Merge the PR and manually trigger the `publish.yml` workflow in scikit-learn-release
  * [ ] Upload the wheels and source tarball to https://test.pypi.org
  * [ ] Create tag on the main repo
  * [ ] Confirm bot detected at https://github.com/conda-forge/scikit-learn-feedstock
        and wait for merge
  * [ ] Upload the wheels and source tarball to PyPI
  * [ ] Announce on mailing list and on social media platforms (LinkedIn, Bluesky, etc.)
  ```
- 다음 버전을 준비하기 위해 `main`에서 `main`을 대상으로 하는 PR을 만듭니다. 이 PR에서는 다음을 해야 합니다.

  - `sklearn/__init__.py`의 dev0 `__version__` 변수를 올립니다. 이는 릴리스 후보 기간에는 최신 안정 버전이 `main` 브랜치보다 한 버전이 아니라 두 버전 뒤처진다는 뜻입니다.
  - `doc/whats_new/` 디렉터리 아래에 새 what’s new 파일을 추가합니다. `doc/whats_new.rst`에 이 새 파일의 항목을 추가하는 것을 잊지 마세요.
  - `pyproject.toml`의 `tool.towncrier` 섹션에 있는 `filename` 필드에서 what’s new 파일을 새로 만든 파일로 변경합니다.
- 릴리스 브랜치에서 `sklearn/__init__.py`의 버전 번호 `__version__`을 `1.11.0rc1`로 변경합니다.
- 계속 릴리스 브랜치에서, `pyproject.toml`의 `[build-system]` 섹션에 있는 빌드 의존성의 상한을 설정하거나 갱신합니다. 하위 호환되지 않는 향후 의존성 릴리스 때문에 유지 관리 브랜치의 빌드가 깨지지 않게 하는 것이 목표입니다.

  상한은 이미 릴리스된 의존성의 최신 부 버전과 일치해야 하고 향후 마이크로(버그 수정) 버전을 허용해야 합니다. 예를 들어 numpy 2.2.5가 가장 최신 버전이면 상한은 <2.3.0으로 설정해야 합니다.
- 릴리스 브랜치에서 다음 버전의 변경 이력, 즉 `doc/whats_new/1.11.rst`를 생성합니다. RC 기간에는 변경 이력을 생성할 때 조각 파일을 유지합니다. 그사이에 생길 수 있는 변경 사항을 포함해 최종 릴리스 때 다시 생성할 것이기 때문입니다.

  ```console
  $ towncrier build --keep --version 1.11.0
  ```
- `[cd build]` 커밋 표시로 휠 빌더를 트리거합니다. [휠 빌더의 워크플로 실행](https://github.com/scikit-learn/scikit-learn/actions/workflows/wheels.yml)도 참고하세요.

  ```console
  $ git commit --allow-empty -m "[cd build] Trigger wheel builder workflow"
  ```

  참고

  `[cd build]`의 약어 CD는 [지속적 전달(Continuous Delivery)](https://en.wikipedia.org/wiki/Continuous_delivery)을 뜻하며, 릴리스 산출물(바이너리 및 소스 패키지)을 생성하는 데 사용하는 자동화를 가리킵니다. 이는 [지속적 통합(Continuous Integration)](https://en.wikipedia.org/wiki/Continuous_integration)을 뜻하는 CI의 확장으로 볼 수 있습니다. GitHub Actions의 CD 워크플로는 야간 빌드를 자동으로 만들고 scikit-learn 개발 브랜치의 패키지를 게시하는 데도 사용됩니다. [야간 빌드 설치하기](../install.md#install-nightly-builds)도 참고하세요.
- PR의 모든 CD 작업이 성공적으로 완료되면 **rebase 모드** 로 병합할 수 있습니다.

  경고

  이 PR은 평소의 squash 모드가 아니라 rebase 모드로 병합해야 합니다. 향후 버그 수정 릴리스에 도움이 되도록 `1.11.X` 브랜치의 이력을 main 브랜치의 이력과 가깝게 유지하려 하기 때문입니다.
- scikit-learn-release에서 “scikit-learn maintenance branch” 입력 필드에 `1.11.X`를 사용해 `publish.yml` 워크플로를 수동으로 트리거합니다: <https://github.com/scikit-learn/scikit-learn-release/actions/workflows/publish.yml>
- `publish.yml` 워크플로는 먼저 휠을 빌드한 다음, `testPyPI`에 업로드하기 위해 (GitHub의 “Required reviewers” 기능을 통해) 릴리스 팀 구성원의 승인을 요청합니다. `testPyPI`에 업로드된 뒤에는 확인 차원에서 휠을 설치하고 로컬에서 테스트를 실행해 볼 수 있습니다.
- 위 단계가 문제없이 진행되었다면 **신중하게** 릴리스의 새 태그를 만듭니다. 주 저장소에 새 태그를 추가하면 특정 자동화 프로세스가 트리거될 수 있으므로, 릴리스가 준비되었다고 거의 확신할 때만 해야 합니다.

  ```console
  $ git tag -a 1.11.0rc1  # in the 1.11.X branch
  $ git push https://github.com/scikit-learn/scikit-learn.git 1.11.0rc1
  ```

  경고

  태그를 만드는 방법으로 릴리스를 게시하는 github 인터페이스를 사용하지 마세요. 웹사이트가 갱신되지 않았고 휠이 아직 업로드되지 않았더라도 저장소를 팔로우하는 모든 사용자에게 자동으로 알림을 보내기 때문입니다.
- conda-forge feedstock 저장소 <https://github.com/conda-forge/scikit-learn-feedstock> 에서 봇이 태그를 감지했는지 확인합니다. 감지하지 않았다면 `rc` 브랜치를 대상으로 릴리스 PR을 제출합니다. PR이 `main` 브랜치와 동기화되도록 갱신하세요. 특히 마지막 릴리스 이후 추가되었을 수 있는 마이그레이션을 백포트합니다.
- 같은 `publish.yml` 워크플로 실행에서 릴리스 팀 구성원이 `PyPI` <https://pypi.org/> 로의 업로드를 승인할 수 있습니다.

  **또는** 생성된 바이너리 휠 패키지와 소스 tarball을 로컬에 모아 모두 PyPI에 업로드할 수도 있습니다.

  로컬에서 산출물 업로드하기

  휠 빌드 GitHub 워크플로의 모든 산출물을 내려받아 로컬 `./dist` 폴더에 넣습니다. `./dist` 폴더의 내용을 확인하세요. 모든 휠과 소스 tarball `.tar.gz`가 들어 있어야 합니다. 이 폴더에 scikit-learn 패키지의 개발 버전이나 이전 버전이 없는지 확인하세요. PyPI에 업로드하기 전에 먼저 `test.pypi.org`에 업로드해 테스트할 수 있습니다.

  참고: 보안상의 이유로 신뢰할 수 있는 게시(trusted publishing) 설정에서 수동 업로드는 금지되어 있습니다. 드물겠지만 현재의 신뢰할 수 있는 게시자(즉 `scikit-learn-release` GitHub Actions 워크플로)를 더 이상 사용할 수 없게 되면, pypi.org와 test.pypi.org의 `scikit-learn` 프로젝트를 다시 설정해 신뢰할 수 있는 게시를 비활성화하고 수동 업로드를 다시 허용해야 합니다. 하지만 타당한 이유가 없는 한 이렇게 하면 안 됩니다.

  ```console
  $ twine upload --verbose --repository-url https://test.pypi.org/legacy/ dist/*
  ```

  그런 다음 모든 것을 한꺼번에 `pypi.org`에 업로드합니다.

  ```console
  $ twine upload dist/*
  ```

`1.11.0` 릴리스를 준비한다고 가정합니다.

- `main` 브랜치에서 새 브랜치를 만든 다음, `1.11.X`를 기준으로 대화형 rebase를 시작해 백포트해야 할 커밋을 선택합니다.

  ```console
  $ git rebase -i upstream/1.11.X
  ```

  그러면 `main`의 모든 최신 커밋을 담은 `git-rebase-todo`와 함께 대화형 rebase가 열립니다. 이 단계에서는 (무언가를 잊거나 의문이 남지 않도록) 적어도 다른 한 사람과 함께 이 대화형 rebase를 수행해야 합니다.

  - 줄을 제거하지 말고, `pick`을 `drop`으로 바꿔 커밋을 제외합니다.
  - 버그 수정 릴리스를 위해 선택할 커밋에는 *일반적으로* `FIX`, `CI`, `DOC` 접두사가 붙어 있습니다. 적어도 이 릴리스의 마일스톤이 지정된 병합된 PR의 모든 커밋을 포함해야 합니다.
  - 버그 수정 릴리스에서 `drop`할 커밋에는 *일반적으로* `FEAT`, `MAINT`, `ENH`, `API` 접두사가 붙어 있습니다. 이들을 포함하지 않는 이유는 동작의 변경(주/부 릴리스에서만 일어나야 합니다)을 막기 위해서입니다.
  - 커밋을 제외하거나 선택한 뒤에는 **종료하지 말고** `git-rebase-todo` 메시지의 내용을 PR에 붙여 넣습니다. 이 파일은 `.git/rebase-merge/git-rebase-todo`에 있습니다.
  - 저장하고 종료해 대화형 rebase를 시작합니다. 필요하면 병합 충돌을 해결합니다.
- `1.11.X` 브랜치를 대상으로 하는 PR을 만듭니다. 진행 상황을 추적하기 위해 다음 릴리스 체크리스트를 이 PR의 설명에 복사합니다.

  ```markdown
  * [ ] Set the version number in the release branch
  * [ ] Set an upper bound on build dependencies in the release branch
  * [ ] Generate the changelog in the release branch
  * [ ] Check that the wheels for the release can be built successfully
  * [ ] Merge the PR and manually trigger the `publish.yml` workflow in scikit-learn-release
  * [ ] Upload the wheels and source tarball to https://test.pypi.org
  * [ ] Create tag on the main repo
  * [ ] Confirm bot detected at https://github.com/conda-forge/scikit-learn-feedstock
        and wait for merge
  * [ ] Upload the wheels and source tarball to PyPI
  * [ ] Update news and what's new date in main branch
  * [ ] Backport news and what's new date in release branch
  * [ ] Cleanup the doc repo to free up space
  * [ ] Update symlink for stable in https://github.com/scikit-learn/scikit-learn.github.io
  * [ ] Publish to https://github.com/scikit-learn/scikit-learn/releases
  * [ ] Announce on mailing list and on social media platforms (LinkedIn, Bluesky, etc.)
  * [ ] Update SECURITY.md in main branch
  ```
- 릴리스 브랜치에서 `sklearn/__init__.py`의 버전 번호 `__version__`을 `1.11.0`으로 변경합니다.
- 계속 릴리스 브랜치에서, `pyproject.toml`의 `[build-system]` 섹션에 있는 빌드 의존성의 상한을 설정하거나 갱신합니다. 하위 호환되지 않는 향후 의존성 릴리스 때문에 유지 관리 브랜치의 빌드가 깨지지 않게 하는 것이 목표입니다.

  상한은 이미 릴리스된 의존성의 최신 부 버전과 일치해야 하고 향후 마이크로(버그 수정) 버전을 허용해야 합니다. 예를 들어 numpy 2.2.5가 가장 최신 버전이면 상한은 <2.3.0으로 설정해야 합니다.
- 릴리스 브랜치에서 다음 버전의 변경 이력, 즉 `doc/whats_new/1.11.rst`를 생성합니다. RC가 아닌 릴리스의 경우 다음을 수행하는 커밋을 푸시합니다.

  - 조각 파일을 유지하지 않고 변경 이력을 생성합니다.

    ```console
    $ towncrier build --version 1.11.0
    ```
  - 릴리스 하이라이트 예제로 링크합니다.
  - 기여자 이름 목록을 추가합니다. 이전 주/부 버전의 마지막 릴리스 태그가 `1.10.0`이라고 가정하면, 다음 명령을 사용해 기여자 이름 목록을 가져올 수 있습니다.

    ```console
    $ git shortlog -s 1.10.0.. | \
        cut -f2- | \
        sed -E '/Copilot|scikit-learn-bot|dependabot/d' | \
        sort --ignore-case | \
        tr "\n" ";" | \
        sed "s/;/, /g;s/, $//" | \
        fold -s | \
        sed 's/[[:space:]]*$//'
    ```

  그런 다음 `main` 브랜치를 대상으로 하는 PR을 만들고 이 커밋을 거기에 cherry-pick합니다.
- `[cd build]` 커밋 표시로 휠 빌더를 트리거합니다. [휠 빌더의 워크플로 실행](https://github.com/scikit-learn/scikit-learn/actions/workflows/wheels.yml)도 참고하세요.

  ```console
  $ git commit --allow-empty -m "[cd build] Trigger wheel builder workflow"
  ```

  참고

  `[cd build]`의 약어 CD는 [지속적 전달(Continuous Delivery)](https://en.wikipedia.org/wiki/Continuous_delivery)을 뜻하며, 릴리스 산출물(바이너리 및 소스 패키지)을 생성하는 데 사용하는 자동화를 가리킵니다. 이는 [지속적 통합(Continuous Integration)](https://en.wikipedia.org/wiki/Continuous_integration)을 뜻하는 CI의 확장으로 볼 수 있습니다. GitHub Actions의 CD 워크플로는 야간 빌드를 자동으로 만들고 scikit-learn 개발 브랜치의 패키지를 게시하는 데도 사용됩니다. [야간 빌드 설치하기](../install.md#install-nightly-builds)도 참고하세요.
- PR의 모든 CD 작업이 성공적으로 완료되면 **rebase 모드** 로 병합할 수 있습니다.

  경고

  이 PR은 평소의 squash 모드가 아니라 rebase 모드로 병합해야 합니다. 향후 버그 수정 릴리스에 도움이 되도록 `1.11.X` 브랜치의 이력을 main 브랜치의 이력과 가깝게 유지하려 하기 때문입니다.
- scikit-learn-release에서 “scikit-learn maintenance branch” 입력 필드에 `1.11.X`를 사용해 `publish.yml` 워크플로를 수동으로 트리거합니다: <https://github.com/scikit-learn/scikit-learn-release/actions/workflows/publish.yml>
- `publish.yml` 워크플로는 먼저 휠을 빌드한 다음, `testPyPI`에 업로드하기 위해 (GitHub의 “Required reviewers” 기능을 통해) 릴리스 팀 구성원의 승인을 요청합니다. `testPyPI`에 업로드된 뒤에는 확인 차원에서 휠을 설치하고 로컬에서 테스트를 실행해 볼 수 있습니다.
- 위 단계가 문제없이 진행되었다면 **신중하게** 릴리스의 새 태그를 만듭니다. 주 저장소에 새 태그를 추가하면 특정 자동화 프로세스가 트리거될 수 있으므로, 릴리스가 준비되었다고 거의 확신할 때만 해야 합니다.

  ```console
  $ git tag -a 1.11.0  # in the 1.11.X branch
  $ git push https://github.com/scikit-learn/scikit-learn.git 1.11.0
  ```

  경고

  태그를 만드는 방법으로 릴리스를 게시하는 github 인터페이스를 사용하지 마세요. 웹사이트가 갱신되지 않았고 휠이 아직 업로드되지 않았더라도 저장소를 팔로우하는 모든 사용자에게 자동으로 알림을 보내기 때문입니다.
- conda-forge feedstock 저장소 <https://github.com/conda-forge/scikit-learn-feedstock> 에서 봇이 태그를 감지했는지 확인합니다. 감지하지 않았다면 `main` 브랜치를 대상으로 릴리스 PR을 제출합니다.
- 같은 `publish.yml` 워크플로 실행에서 릴리스 팀 구성원이 `PyPI` <https://pypi.org/> 로의 업로드를 승인할 수 있습니다.

  **또는** 생성된 바이너리 휠 패키지와 소스 tarball을 로컬에 모아 모두 PyPI에 업로드할 수도 있습니다.

  로컬에서 산출물 업로드하기

  휠 빌드 GitHub 워크플로의 모든 산출물을 내려받아 로컬 `./dist` 폴더에 넣습니다. `./dist` 폴더의 내용을 확인하세요. 모든 휠과 소스 tarball `.tar.gz`가 들어 있어야 합니다. 이 폴더에 scikit-learn 패키지의 개발 버전이나 이전 버전이 없는지 확인하세요. PyPI에 업로드하기 전에 먼저 `test.pypi.org`에 업로드해 테스트할 수 있습니다.

  참고: 보안상의 이유로 신뢰할 수 있는 게시(trusted publishing) 설정에서 수동 업로드는 금지되어 있습니다. 드물겠지만 현재의 신뢰할 수 있는 게시자(즉 `scikit-learn-release` GitHub Actions 워크플로)를 더 이상 사용할 수 없게 되면, pypi.org와 test.pypi.org의 `scikit-learn` 프로젝트를 다시 설정해 신뢰할 수 있는 게시를 비활성화하고 수동 업로드를 다시 허용해야 합니다. 하지만 타당한 이유가 없는 한 이렇게 하면 안 됩니다.

  ```console
  $ twine upload --verbose --repository-url https://test.pypi.org/legacy/ dist/*
  ```

  그런 다음 모든 것을 한꺼번에 `pypi.org`에 업로드합니다.

  ```console
  $ twine upload dist/*
  ```
- `main` 브랜치에서 `doc/templates/index.html`을 편집해 랜딩 페이지의 “News” 섹션과 릴리스 월을 변경합니다. 오래된 항목(2년 전 또는 릴리스 세 번 전)을 제거하고 “On-going development” 항목을 갱신하는 것을 잊지 마세요. 그런 다음 릴리스 브랜치에 cherry-pick합니다.
- `scikit-learn/scikit-learn.github.io`는 크기가 이상적으로 5GB 미만으로 유지되도록 정리해야 합니다. 이 작업을 하기 전에, 필요할 경우에 대비해 저장소의 이력을 보관할 곳이 있도록 자신의 사용자 계정에 기존 저장소의 새 포크를 만드세요. 다음 명령은 저장소에서 이력을 제거합니다.

  ```console
  $ # need a non-shallow copy, and using https is much faster than ssh here
  $ # note that this will be a large download size, up to 100GB (repo size limit)
  $ git clone https://github.com/scikit-learn/scikit-learn.github.io.git
  $ cd scikit-learn.github.io
  $ git remote add write git@github.com:scikit-learn/scikit-learn.github.io.git
  $ # checkout an orphan branch w/o history
  $ git checkout --orphan temp_branch
  $ git add -A
  $ git commit -m "Initial commit after purging history"
  $ git branch -D main
  $ # rename current branch to main to replace it
  $ git branch -m main
  $ git push --force write main
  ```
- <https://github.com/scikit-learn/scikit-learn.github.io> 에서 `stable`의 심볼릭 링크와 `versionwarning.js`의 `latestStable` 변수를 갱신합니다.

  ```console
  $ cd /tmp
  $ git clone --depth 1 --no-checkout https://github.com/scikit-learn/scikit-learn.github.io.git
  $ cd scikit-learn.github.io
  $ echo stable > .git/info/sparse-checkout
  $ git checkout main
  $ rm stable
  $ ln -s 1.11 stable
  $ sed -i "s/latestStable = '.*/latestStable = '1.11';/" versionwarning.js
  $ git add stable versionwarning.js
  $ git commit -m "Update stable to point to 1.11"
  $ git push origin main
  ```
- <https://github.com/scikit-learn/scikit-learn/releases> 에 릴리스를 게시하고 메일링 리스트와 소셜 네트워크에 알립니다. 릴리스 노트에 변경 이력 링크를 추가하는 것을 기억하세요. 이상적으로는 패키지를 PyPI와 conda-forge 양쪽에서 모두 사용할 수 있고 웹사이트가 최신 상태가 된 뒤에만 이 단계를 수행합니다.
- 최신 지원 버전 `1.11.0`을 반영하도록 `SECURITY.md`를 갱신합니다.

`1.10.1` 릴리스를 준비한다고 가정합니다.

- `main` 브랜치에서 새 브랜치를 만든 다음, `1.10.X`를 기준으로 대화형 rebase를 시작해 백포트해야 할 커밋을 선택합니다.

  ```console
  $ git rebase -i upstream/1.10.X
  ```

  그러면 `main`의 모든 최신 커밋을 담은 `git-rebase-todo`와 함께 대화형 rebase가 열립니다. 이 단계에서는 (무언가를 잊거나 의문이 남지 않도록) 적어도 다른 한 사람과 함께 이 대화형 rebase를 수행해야 합니다.

  - 줄을 제거하지 말고, `pick`을 `drop`으로 바꿔 커밋을 제외합니다.
  - 버그 수정 릴리스를 위해 선택할 커밋에는 *일반적으로* `FIX`, `CI`, `DOC` 접두사가 붙어 있습니다. 적어도 이 릴리스의 마일스톤이 지정된 병합된 PR의 모든 커밋을 포함해야 합니다.
  - 버그 수정 릴리스에서 `drop`할 커밋에는 *일반적으로* `FEAT`, `MAINT`, `ENH`, `API` 접두사가 붙어 있습니다. 이들을 포함하지 않는 이유는 동작의 변경(주/부 릴리스에서만 일어나야 합니다)을 막기 위해서입니다.
  - 커밋을 제외하거나 선택한 뒤에는 **종료하지 말고** `git-rebase-todo` 메시지의 내용을 PR에 붙여 넣습니다. 이 파일은 `.git/rebase-merge/git-rebase-todo`에 있습니다.
  - 저장하고 종료해 대화형 rebase를 시작합니다. 필요하면 병합 충돌을 해결합니다.
- `1.10.X` 브랜치를 대상으로 하는 PR을 만듭니다. 진행 상황을 추적하기 위해 다음 릴리스 체크리스트를 이 PR의 설명에 복사합니다.

  ```markdown
  * [ ] Set the version number in the release branch
  * [ ] Set an upper bound on build dependencies in the release branch
  * [ ] Generate the changelog in the release branch
  * [ ] Check that the wheels for the release can be built successfully
  * [ ] Merge the PR and manually trigger the `publish.yml` workflow in scikit-learn-release
  * [ ] Upload the wheels and source tarball to https://test.pypi.org
  * [ ] Create tag on the main repo
  * [ ] Confirm bot detected at https://github.com/conda-forge/scikit-learn-feedstock
        and wait for merge
  * [ ] Upload the wheels and source tarball to PyPI
  * [ ] Update news and what's new date in main branch
  * [ ] Backport news and what's new date in release branch
  * [ ] Publish to https://github.com/scikit-learn/scikit-learn/releases
  * [ ] Announce on mailing list and on social media platforms (LinkedIn, Bluesky, etc.)
  * [ ] Update SECURITY.md in main branch
  ```
- 릴리스 브랜치에서 `sklearn/__init__.py`의 버전 번호 `__version__`을 `1.10.1`로 변경합니다.
- 계속 릴리스 브랜치에서, `pyproject.toml`의 `[build-system]` 섹션에 있는 빌드 의존성의 상한을 설정하거나 갱신합니다. 하위 호환되지 않는 향후 의존성 릴리스 때문에 유지 관리 브랜치의 빌드가 깨지지 않게 하는 것이 목표입니다.

  상한은 이미 릴리스된 의존성의 최신 부 버전과 일치해야 하고 향후 마이크로(버그 수정) 버전을 허용해야 합니다. 예를 들어 numpy 2.2.5가 가장 최신 버전이면 상한은 <2.3.0으로 설정해야 합니다.
- 릴리스 브랜치에서 다음 버전의 변경 이력, 즉 `doc/whats_new/1.10.rst`를 생성합니다. RC가 아닌 릴리스의 경우 다음을 수행하는 커밋을 푸시합니다.

  - 조각 파일을 유지하지 않고 변경 이력을 생성합니다.

    ```console
    $ towncrier build --version 1.10.1
    ```
  - 기여자 이름 목록을 추가합니다. 이전 주/부 버전의 마지막 릴리스 태그가 `1.9.1`이라고 가정하면, 다음 명령을 사용해 기여자 이름 목록을 가져올 수 있습니다.

    ```console
    $ git shortlog -s 1.9.1.. | \
        cut -f2- | \
        sed -E '/Copilot|scikit-learn-bot|dependabot/d' | \
        sort --ignore-case | \
        tr "\n" ";" | \
        sed "s/;/, /g;s/, $//" | \
        fold -s | \
        sed 's/[[:space:]]*$//'
    ```

  그런 다음 `main` 브랜치를 대상으로 하는 PR을 만들고 이 커밋을 거기에 cherry-pick합니다.
- `[cd build]` 커밋 표시로 휠 빌더를 트리거합니다. [휠 빌더의 워크플로 실행](https://github.com/scikit-learn/scikit-learn/actions/workflows/wheels.yml)도 참고하세요.

  ```console
  $ git commit --allow-empty -m "[cd build] Trigger wheel builder workflow"
  ```

  참고

  `[cd build]`의 약어 CD는 [지속적 전달(Continuous Delivery)](https://en.wikipedia.org/wiki/Continuous_delivery)을 뜻하며, 릴리스 산출물(바이너리 및 소스 패키지)을 생성하는 데 사용하는 자동화를 가리킵니다. 이는 [지속적 통합(Continuous Integration)](https://en.wikipedia.org/wiki/Continuous_integration)을 뜻하는 CI의 확장으로 볼 수 있습니다. GitHub Actions의 CD 워크플로는 야간 빌드를 자동으로 만들고 scikit-learn 개발 브랜치의 패키지를 게시하는 데도 사용됩니다. [야간 빌드 설치하기](../install.md#install-nightly-builds)도 참고하세요.
- PR의 모든 CD 작업이 성공적으로 완료되면 **rebase 모드** 로 병합할 수 있습니다.

  경고

  이 PR은 평소의 squash 모드가 아니라 rebase 모드로 병합해야 합니다. 향후 버그 수정 릴리스에 도움이 되도록 `1.10.X` 브랜치의 이력을 main 브랜치의 이력과 가깝게 유지하려 하기 때문입니다.
- scikit-learn-release에서 “scikit-learn maintenance branch” 입력 필드에 `1.10.X`를 사용해 `publish.yml` 워크플로를 수동으로 트리거합니다: <https://github.com/scikit-learn/scikit-learn-release/actions/workflows/publish.yml>
- `publish.yml` 워크플로는 먼저 휠을 빌드한 다음, `testPyPI`에 업로드하기 위해 (GitHub의 “Required reviewers” 기능을 통해) 릴리스 팀 구성원의 승인을 요청합니다. `testPyPI`에 업로드된 뒤에는 확인 차원에서 휠을 설치하고 로컬에서 테스트를 실행해 볼 수 있습니다.
- 위 단계가 문제없이 진행되었다면 **신중하게** 릴리스의 새 태그를 만듭니다. 주 저장소에 새 태그를 추가하면 특정 자동화 프로세스가 트리거될 수 있으므로, 릴리스가 준비되었다고 거의 확신할 때만 해야 합니다.

  ```console
  $ git tag -a 1.10.1  # in the 1.10.X branch
  $ git push https://github.com/scikit-learn/scikit-learn.git 1.10.1
  ```

  경고

  태그를 만드는 방법으로 릴리스를 게시하는 github 인터페이스를 사용하지 마세요. 웹사이트가 갱신되지 않았고 휠이 아직 업로드되지 않았더라도 저장소를 팔로우하는 모든 사용자에게 자동으로 알림을 보내기 때문입니다.
- conda-forge feedstock 저장소 <https://github.com/conda-forge/scikit-learn-feedstock> 에서 봇이 태그를 감지했는지 확인합니다. 감지하지 않았다면 `main` 브랜치를 대상으로 릴리스 PR을 제출합니다.
- 같은 `publish.yml` 워크플로 실행에서 릴리스 팀 구성원이 `PyPI` <https://pypi.org/> 로의 업로드를 승인할 수 있습니다.

  **또는** 생성된 바이너리 휠 패키지와 소스 tarball을 로컬에 모아 모두 PyPI에 업로드할 수도 있습니다.

  로컬에서 산출물 업로드하기

  휠 빌드 GitHub 워크플로의 모든 산출물을 내려받아 로컬 `./dist` 폴더에 넣습니다. `./dist` 폴더의 내용을 확인하세요. 모든 휠과 소스 tarball `.tar.gz`가 들어 있어야 합니다. 이 폴더에 scikit-learn 패키지의 개발 버전이나 이전 버전이 없는지 확인하세요. PyPI에 업로드하기 전에 먼저 `test.pypi.org`에 업로드해 테스트할 수 있습니다.

  참고: 보안상의 이유로 신뢰할 수 있는 게시(trusted publishing) 설정에서 수동 업로드는 금지되어 있습니다. 드물겠지만 현재의 신뢰할 수 있는 게시자(즉 `scikit-learn-release` GitHub Actions 워크플로)를 더 이상 사용할 수 없게 되면, pypi.org와 test.pypi.org의 `scikit-learn` 프로젝트를 다시 설정해 신뢰할 수 있는 게시를 비활성화하고 수동 업로드를 다시 허용해야 합니다. 하지만 타당한 이유가 없는 한 이렇게 하면 안 됩니다.

  ```console
  $ twine upload --verbose --repository-url https://test.pypi.org/legacy/ dist/*
  ```

  그런 다음 모든 것을 한꺼번에 `pypi.org`에 업로드합니다.

  ```console
  $ twine upload dist/*
  ```
- `main` 브랜치에서 `doc/templates/index.html`을 편집해 랜딩 페이지의 “News” 섹션과 릴리스 월을 변경합니다. 그런 다음 릴리스 브랜치에 cherry-pick합니다.
- <https://github.com/scikit-learn/scikit-learn/releases> 에 릴리스를 게시하고 메일링 리스트와 소셜 네트워크에 알립니다. 릴리스 노트에 변경 이력 링크를 추가하는 것을 기억하세요. 이상적으로는 패키지를 PyPI와 conda-forge 양쪽에서 모두 사용할 수 있고 웹사이트가 최신 상태가 된 뒤에만 이 단계를 수행합니다.
- 최신 지원 버전 `1.10.1`을 반영하도록 `SECURITY.md`를 갱신합니다.

## 저자 목록 갱신하기

이 절은 [scikit-learn을 만드는 사람들](../about.md#authors)을 갱신하는 일에 관한 것입니다. 먼저 `read:org` 권한이 있는 [GitHub의 classic 토큰](https://github.com/settings/tokens/new)을 만듭니다. 그런 다음 아래 스크립트를 실행하고 요청이 나오면 토큰을 입력합니다.

```console
$ cd build_tools
$ make authors  # Enter the token when prompted
```

## 의존성의 최소 버전을 올리는 지침

- **최소 Python 버전**: scikit-learn 부 릴리스(`X.Y.0`) 시점에, 최초 릴리스 날짜가 4년보다 오래된 Python 버전의 지원을 중단합니다. 즉, 최소 Python 버전은 나온 지 3년에서 4년 사이입니다.
- **컴파일된 의존성**(numpy, scipy 및 pandas, matplotlib, pyamg, pillow 등 컴파일된 선택적 의존성): 최소 Python 버전용 휠이 있는 가장 오래된 부 릴리스(`X.Y.0`)를 택합니다. 실제로는 최소 지원 버전이 나온 지 약 3년, 어쩌면 조금 덜 되었다는 뜻입니다.
- **순수 Python 의존성**(joblib, narwhals, threadpoolctl): scikit-learn 릴리스 시점에 최소 지원 버전은 나온 지 2년 이상 된 가장 최신 부 릴리스(`X.Y.0`)입니다.
- 일부 예외적인 경우에는 이 지침보다 덜 보수적으로 결정할 수 있습니다. 예를 들어 의존성 중 하나의 보안 버그 수정이나 중대한 버그 수정 때문에 유지 관리 측면에서 지원 비용이 너무 커지는 경우입니다.

`maint_tools/bump-dependencies-versions.py`는 이 규칙을 구현하며, 새로운 최소 의존성 버전을 알아내는 데 사용할 수 있습니다. 예상되는 scikit-learn 릴리스 날짜를 입력으로 받습니다. 예:

```bash
python maint_tools/bump-dependencies-versions.py 2025-12-01
```

## 풀 리퀘스트 병합하기

GitHub에서 PR을 병합할 때 개별 커밋은 squash됩니다. 병합하기 전에 다음에 유의하세요.

- 필요하면 결과 커밋 제목을 편집할 수 있습니다. 그러면 기본적으로 PR 제목도 바뀐다는 점에 유의하세요.
- 모든 커밋의 제목을 담은 상세 설명은 편집하거나 삭제할 수 있습니다.
- 코드 기여자가 여러 명인 PR에서는 상세 설명에 `Co-authored-by: name <name@example.com>` 태그를 유지하도록 주의해야 합니다. 이렇게 하면 PR이 [여러 공동 저자](https://help.github.com/en/github/committing-changes-to-your-project/creating-a-commit-with-multiple-authors)를 가진 것으로 표시됩니다. 코드 기여가 공동 저자로 인정할 만큼 상당한지는 what’s new 항목과 마찬가지로 메인테이너의 재량에 맡깁니다.

## `scikit-learn.org` 웹사이트

scikit-learn 웹사이트(<https://scikit-learn.org>)는 GitHub에서 호스팅되지만, <https://github.com/scikit-learn/scikit-learn.github.io> 저장소에 푸시해 수동으로 갱신하는 일은 거의 없어야 합니다. 대부분의 갱신은 (`/dev`의 경우) `main`이나 릴리스 브랜치 `A.B.X`에 푸시하면 되며, Circle CI가 이로부터 문서를 자동으로 빌드하고 업로드합니다.

## 실험적 기능

[`sklearn.experimental`](https://scikit-learn.org/stable/api/sklearn.experimental.html#module-sklearn.experimental "(sklref에서)") 모듈은 0.21에서 도입되었으며, 사용 중단 주기 없이 변경될 수 있는 실험적 기능과 추정기를 담고 있습니다.

실험적 모듈을 만들려면 [enable_halving_search_cv.py](https://github.com/scikit-learn/scikit-learn/blob/362cb92bb2f5b878229ea4f59519ad31c2fcee76/sklearn/experimental/enable_halving_search_cv.py)나 [enable_iterative_imputer.py](https://github.com/scikit-learn/scikit-learn/blob/c9c89cfc85dd8dfefd7921c16c87327d03140a06/sklearn/experimental/enable_iterative_imputer.py)의 내용을 참고하세요.

참고

이들은 해당 추정기가 아직 실험적이던 0.24 기준의 고정 링크입니다. 이 글을 읽는 시점에는 안정화되었을 수 있으므로 고정 링크를 사용했습니다. 실험적 상태에서 안정 상태로 전환하는 방법은 아래를 참고하세요.

공개 임포트 경로는 단순한 `.py` 모듈이 아니라 (`sklearn/ensemble`이나 `sklearn/impute` 같은) 공개 하위 패키지여야 합니다. 또한 임포트되는 (비공개) 실험적 기능은 공개 하위 패키지의 하위 모듈/하위 패키지에 있어야 합니다. 예: `sklearn/ensemble/_hist_gradient_boosting/`, `sklearn/impute/_iterative.py`. 이는 나중에 기능이 더 이상 실험적이지 않게 되었을 때도 피클이 계속 동작하게 하기 위해 필요합니다.

타입 검사기(예: `pyrefly`) 오류를 피하려면 부모 모듈에서 `if typing.TYPE_CHECKING` 검사로 보호한 채 실험적 추정기를 직접 임포트해야 합니다. 예제는 [sklearn/ensemble/__init__.py](https://github.com/scikit-learn/scikit-learn/blob/c9c89cfc85dd8dfefd7921c16c87327d03140a06/sklearn/ensemble/__init__.py)나 [sklearn/impute/__init__.py](https://github.com/scikit-learn/scikit-learn/blob/c9c89cfc85dd8dfefd7921c16c87327d03140a06/sklearn/impute/__init__.py)를 참고하세요. [test_enable_hist_gradient_boosting.py](https://github.com/scikit-learn/scikit-learn/blob/c9c89cfc85dd8dfefd7921c16c87327d03140a06/sklearn/experimental/tests/test_enable_hist_gradient_boosting.py)에 있는 테스트를 본떠 기본 테스트도 작성해 주세요.

작성하는 모든 사용자 대상 코드에 기능이 실험적이라는 점을 명시적으로 언급하고, PEP8 관련 경고를 피하기 위해 `# noqa` 주석을 추가하세요:

```python
# To use this experimental feature, we need to explicitly ask for it
from sklearn.experimental import enable_iterative_imputer  # noqa
from sklearn.impute import IterativeImputer
```

문서가 올바르게 렌더링되도록 `doc/conf.py`에서도 `enable_my_experimental_feature`를 임포트해 주세요. 그렇지 않으면 sphinx가 해당 모듈을 감지하고 임포트할 수 없습니다. `from sklearn.experimental import *`를 사용하는 것은 **동작하지 않는다는** 점에 유의하세요.

참고

`sklearn.datasets.fetch_openml`처럼 일부 실험적 클래스와 함수는 [`sklearn.experimental`](https://scikit-learn.org/stable/api/sklearn.experimental.html#module-sklearn.experimental "(sklref에서)") 모듈에 포함되지 않을 수 있습니다.

기능이 안정화되면 scikit-learn 코드베이스에서 `enable_my_experimental_feature`를 모두 제거하고, [enable_hist_gradient_boosting.py](https://github.com/scikit-learn/scikit-learn/blob/main/sklearn/experimental/enable_hist_gradient_boosting.py)에서처럼 `enable_my_experimental_feature`를 경고만 발생시키고 아무 일도 하지 않게 만듭니다. 사용자의 코드를 깨뜨리고 싶지 않으므로 이 파일은 무기한 남아 있어야 하며, 경고로 그 임포트를 제거하도록 유도할 뿐입니다. 테스트도 그에 맞게 갱신하는 것을 기억하세요. [test_enable_hist_gradient_boosting.py](https://github.com/scikit-learn/scikit-learn/blob/main/sklearn/experimental/tests/test_enable_hist_gradient_boosting.py)를 참고하세요.
