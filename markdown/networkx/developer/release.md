<!-- 원문: https://networkx.org/documentation/stable/developer/release.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 릴리스 전 체크리스트

NetworkX 릴리스를 만들기 전에 다시 확인할 사항은 다음과 같습니다.

- `README.rst`와 `LICENSE.txt`의 저작권 표시가 현재 연도로 업데이트되어 있는지 확인합니다.

# 릴리스 절차

- 릴리스 변수를 설정합니다.

  ```bash
  export VERSION=<version number>
  export PREVIOUS=<previous version number>
  export ORG="networkx"
  export REPO="networkx"
  ```

  사전 릴리스인 경우:

  ```bash
  export NOTES="doc/release/release_dev.rst"
  ```

  정식 릴리스인 경우:

  ```bash
  export NOTES="doc/release/release_${VERSION}.rst"
  git rm doc/release/release_dev.rst
  ```
- 릴리스 노트를 자동 생성합니다.

  ```bash
  changelist ${ORG}/${REPO} networkx-${PREVIOUS} main --version ${VERSION} --out ${NOTES} --format rst
  changelist ${ORG}/${REPO} networkx-${PREVIOUS} main --version ${VERSION} --out ${VERSION}.md
  ```

  참고

  여기에서 릴리스 노트는 두 번 생성됩니다. reST 버전은 문서에 포함되고, markdown 버전은 GitHub의 릴리스에 포함됩니다.
- 릴리스를 추가하기 위해 `doc/_static/version_switcher.json`을 편집하고, 키-값 쌍 `"preferred": true`를 가장 최근의 안정 버전으로 옮긴 다음 커밋합니다. `rc`인 경우 이 단계를 건너뜁니다.
- `doc/release/index.rst`를 업데이트합니다.
- `networkx/__init__.py`의 `__version__`을 업데이트합니다.
- 변경 사항을 커밋합니다.

  ```bash
  git add networkx/__init__.py ${NOTES} doc/_static/version_switcher.json doc/release/index.rst
  git commit -m "Designate ${VERSION} release"
  ```
- 버전 번호를 git 태그로 추가합니다.

  ```bash
  git tag -s networkx-${VERSION} -m "signed ${VERSION} tag"
  ```
- 새 메타데이터를 github에 푸시합니다.

  ```bash
  git push --tags origin main
  ```

  (여기서 `origin`은 `github.com:networkx/networkx` 저장소의 이름입니다.)
- github 릴리스 페이지를 검토합니다: <https://github.com/networkx/networkx/tags>
- 웹의 문서를 업데이트합니다.

  참고

  이 단계는 rc 릴리스에는 적용되지 않습니다.

  문서는 별도의 저장소에 보관되어 있습니다: <https://github.com/networkx/documentation>

  - CI 서비스가 GitHub Pages에 배포할 때까지 기다립니다
  - 브랜치를 원격 저장소와 동기화합니다: `git pull`.
  - CI 서비스가 빌드한 문서를 복사합니다. `documentation` 저장소의 최상위에 있다고 가정하면 다음과 같습니다.

    ```bash
    # FIXME - use eol_banner.html
    cp -a latest ../networkx-${VERSION}
    git reset --hard <commit from last release>
    mv ../networkx-${VERSION} .
    rm -rf stable
    cp -rf networkx-${VERSION} stable
    git add networkx-${VERSION} stable
    git commit -m "Add ${VERSION} docs"
    git push  # force push---be careful!
    ```
- `networkx/__init__.py`의 `__version__`을 업데이트합니다. 새 버전은 릴리스가 rc인지 여부에 따라 패치 번호나 rc 번호 중 하나를 증가시켜야 합니다. 예를 들어 버전 `X.Y`를 릴리스한다면 `__version__`을 `X.Y.1rc0.dev0`으로 업데이트해야 합니다. 릴리스가 rc라면 대신 rc 번호를 증가시킵니다. 예를 들어 `X.Yrc0`을 릴리스한다면 `__version__`을 `X.Yrc1.dev0`으로 업데이트해야 합니다.

  - 변경 사항을 커밋하고 푸시합니다.

    ```bash
    git add networkx/__init__.py
    git commit -m "Bump release version"
    git push origin main
    ```
- 웹 첫 페이지를 업데이트합니다.

  참고

  이 단계는 rc 릴리스에는 적용되지 않습니다.

  웹페이지는 별도의 저장소에 보관되어 있습니다: <https://github.com/networkx/website>

  - 브랜치를 원격 저장소와 동기화합니다: `git pull`. 브랜치가 동기화되지 않은 상태에서 `make github`을 시도하면 골치 아픈 문제가 생깁니다.
  - `build/index.html`을 업데이트합니다.
  - `build/_static/docversions.js`를 편집하고 커밋합니다
  - 변경 사항을 저장소에 푸시합니다.
  - `make github`을 사용해 배포합니다.
- 메일링 리스트에 릴리스 노트를 게시합니다.

  - [networkx-discuss@googlegroups.com](mailto:networkx-discuss%40googlegroups.com)
