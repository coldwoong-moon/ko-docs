<!-- 원문: https://scikit-learn.org/stable/developers/tips.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 개발자를 위한 팁과 요령

## 생산성을 높이고 평정심을 지키는 팁

이 절에서는 풀 리퀘스트를 리뷰하거나 단위 테스트를 실행하는 등의 일을 할 때 삶의 질을 높여 줄 수 있는 유용한 조언과 도구를 모았습니다. 이 요령 중 일부는 [TamperMonkey](https://tampermonkey.net/)나 [GreaseMonkey](https://www.greasespot.net/) 같은 브라우저 확장 프로그램이 필요한 사용자 스크립트입니다. 사용자 스크립트를 설정하려면 이 확장 프로그램 중 하나가 설치되고 활성화되어 실행 중이어야 합니다. 사용자 스크립트는 GitHub gist로 제공됩니다. 설치하려면 gist 페이지의 “Raw” 버튼을 클릭하세요.

### 풀 리퀘스트에서 오래된 diff 접고 펼치기

GitHub은 해당 코드 줄이 그사이에 변경되면 PR의 토론을 숨깁니다. 이 [사용자 스크립트](https://raw.githubusercontent.com/lesteve/userscripts/master/github-expand-all.user.js)는 숨겨진 토론을 한꺼번에 모두 펼쳐 따라잡을 수 있게 하는 단축키(글을 쓰는 시점에는 Control-Alt-P이지만 확실히 하려면 코드를 확인하세요)를 제공합니다.

### 풀 리퀘스트를 원격 추적 브랜치로 체크아웃하기

로컬 포크의 `.git/config`에서 `[remote "upstream"]` 제목 아래에 다음 줄을 추가합니다:

```python
fetch = +refs/pull/*/head:refs/remotes/upstream/pr/*
```

그러면 `git checkout pr/PR_NUMBER`를 사용해 해당 번호의 풀 리퀘스트 코드로 이동할 수 있습니다. ([자세한 내용은 이 gist에서 읽어 보세요.](https://gist.github.com/piscisaureus/3342247))

### 풀 리퀘스트에 코드 커버리지 표시하기

CodeCov 지속적 통합이 생성한 코드 커버리지 보고서를 겹쳐 표시하려면 [이 브라우저 확장 프로그램](https://github.com/codecov/browser-extension)을 고려해 보세요. 각 줄의 커버리지가 줄 번호 뒤의 배경색으로 표시됩니다.

### 유용한 pytest 별칭과 플래그

전체 테스트 모음을 실행하는 데는 시간이 꽤 오래 걸립니다. 더 빠르게 반복하려면 pytest 선택자를 사용해 테스트의 일부를 선택할 수 있습니다. 특히 [노드 ID를 기준으로 단일 테스트](https://docs.pytest.org/en/latest/example/markers.html#selecting-tests-based-on-their-node-id)를 실행할 수 있습니다.

```console
$ pytest -v sklearn/linear_model/tests/test_logistic.py::test_sparsify
```

또는 [-k pytest 매개변수](https://docs.pytest.org/en/latest/example/markers.html#using-k-expr-to-select-tests-based-on-their-name)를 사용해 이름을 기준으로 테스트를 선택할 수 있습니다. 예를 들어 다음은

```console
$ pytest sklearn/tests/test_common.py -v -k LogisticRegression
```

`LogisticRegression` 추정기에 대한 모든 [공통 테스트](../glossary.md#term-common-tests)를 실행합니다.

단위 테스트가 실패하면 다음 요령으로 디버깅을 더 쉽게 할 수 있습니다.

1. 명령줄 인수 `pytest -l`은 실패가 발생했을 때 지역 변수를 출력하도록 pytest에 지시합니다.
2. `pytest --pdb` 인수는 실패 시 Python 디버거로 들어갑니다. 대신 기능이 풍부한 IPython 디버거 `ipdb`로 들어가려면 다음과 같이 셸 별칭을 설정할 수 있습니다.

   ```console
   $ pytest --pdbcls=IPython.terminal.debugger:TerminalPdb --capture no
   ```

유용할 수 있는 그 밖의 `pytest` 옵션은 다음과 같습니다.

- `-x`: 첫 번째 테스트가 실패하면 종료합니다.
- `--lf`: 이전 실행에서 실패한 테스트를 다시 실행합니다.
- `--ff`: 이전의 모든 테스트를 다시 실행하되, 실패한 테스트를 먼저 실행합니다.
- `-s`: pytest가 `print()` 문의 출력을 캡처하지 않게 합니다.
- `--tb=short` 또는 `--tb=line`: 로그의 길이를 제어합니다.
- `--runxfail`: 알려진 실패(XFAIL)로 표시된 테스트도 실행하고 오류를 보고합니다.

지속적 통합 테스트는 `FutureWarning`이 제대로 처리되지 않으면 오류가 나므로, `pytest`를 `-Werror::FutureWarning` 플래그와 함께 실행하는 것도 권장합니다.

### 리뷰용 표준 답글

이들 중 일부를 리뷰용으로 GitHub의 [저장된 답글](https://github.com/settings/replies/)에 저장해 두면 도움이 될 수 있습니다.

이슈: 사용법 질문

```text
You are asking a usage question. The issue tracker is for bugs and new features. For usage questions, it is recommended to try [Stack Overflow](https://stackoverflow.com/questions/tagged/scikit-learn) or [the Mailing List](https://mail.python.org/mailman/listinfo/scikit-learn).

Unfortunately, we need to close this issue as this issue tracker is a communication tool used for the development of scikit-learn. The additional activity created by usage questions crowds it too much and impedes this development. The conversation can continue here, however there is no guarantee that it will receive attention from core developers.
```

이슈: 문서 갱신 환영

```text
Please feel free to offer a pull request updating the documentation if you feel it could be improved.
```

이슈: 버그에 대한 자체 완결형 예제

```text
Please provide [self-contained example code](https://scikit-learn.org/dev/developers/minimal_reproducer.html), including imports and data (if possible), so that other contributors can just run it and reproduce your issue. Ideally your example code should be minimal.
```

이슈: 소프트웨어 버전

````text
To help diagnose your issue, please paste the output of:
```py
import sklearn; sklearn.show_versions()
```
Thanks.
````

이슈: 코드 블록

````text
Readability can be greatly improved if you [format](https://help.github.com/articles/creating-and-highlighting-code-blocks/) your code snippets and complete error messages appropriately. For example:

    ```python
    print(something)
    ```

generates:

```python
print(something)
```

And:

    ```pytb
    Traceback (most recent call last):
        File "<stdin>", line 1, in <module>
    ImportError: No module named 'hello'
    ```

generates:

```pytb
Traceback (most recent call last):
    File "<stdin>", line 1, in <module>
ImportError: No module named 'hello'
```

You can edit your issue descriptions and comments at any time to improve readability. This helps maintainers a lot. Thanks!
````

이슈/댓글: 코드로 링크하기

```text
Friendly advice: for clarity's sake, you can link to code like [this](https://help.github.com/articles/creating-a-permanent-link-to-a-code-snippet/).
```

이슈/댓글: 댓글로 링크하기

```text
Please use links to comments, which make it a lot easier to see what you are referring to, rather than just linking to the issue. See [this](https://stackoverflow.com/questions/25163598/how-do-i-reference-a-specific-issue-comment-on-github) for more details.
```

PR-NEW: 더 나은 설명과 제목

```text
Thanks for the pull request! Please make the title of the PR more descriptive. The title will become the commit message when this is merged. You should state what issue (or PR) it fixes/resolves in the description using the syntax described [here](https://scikit-learn.org/dev/developers/contributing.html#contributing-pull-requests).
```

PR-NEW: Fix #

```text
Please use "Fix #issueNumber" in your PR description (and you can do it more than once). This way the associated issue gets closed automatically when the PR is merged. For more details, look at [this](https://github.com/blog/1506-closing-issues-via-pull-requests).
```

PR-NEW 또는 이슈: 유지 관리 비용

```text
Every feature we include has a [maintenance cost](https://scikit-learn.org/dev/faq.html#why-are-you-so-selective-on-what-algorithms-you-include-in-scikit-learn). Our maintainers are mostly volunteers. For a new feature to be included, we need evidence that it is often useful and, ideally, [well-established](https://scikit-learn.org/dev/faq.html#what-are-the-inclusion-criteria-for-new-algorithms) in the literature or in practice. Also, we expect PR authors to take part in the maintenance for the code they submit, at least initially. That doesn't stop you implementing it for yourself and publishing it in a separate repository, or even [scikit-learn-contrib](https://scikit-learn-contrib.github.io).
```

PR-WIP: 병합하기 전에 필요한 것은?

```text
Please clarify (perhaps as a TODO list in the PR description) what work you believe still needs to be done before it can be reviewed for merge. When it is ready, please prefix the PR title with `[MRG]`.
```

PR-WIP: 회귀 테스트 필요

```text
Please add a [non-regression test](https://en.wikipedia.org/wiki/Non-regression_testing) that would fail at main but pass in this PR.
```

PR-MRG: 인내심

```text
Before merging, we generally require two core developers to agree that your pull request is desirable and ready. [Please be patient](https://scikit-learn.org/dev/faq.html#why-is-my-pull-request-not-getting-any-attention), as we mostly rely on volunteered time from busy core developers. (You are also welcome to help us out with [reviewing other PRs](https://scikit-learn.org/dev/developers/contributing.html#code-review-guidelines).)
```

PR-MRG: 새로운 기능 문서에 추가

```text
Please add an entry to the future changelog by adding an RST fragment into the module associated with your change located in `doc/whats_new/upcoming_changes`. Refer to the following [README](https://github.com/scikit-learn/scikit-learn/blob/main/doc/whats_new/upcoming_changes/README.md) for full instructions.
```

PR: 관련 없는 부분을 변경하지 않기

```text
Please do not change unrelated lines. It makes your contribution harder to review and may introduce merge conflicts to other pull requests.
```

### CI 문제 디버깅하기

CI 문제는 여러 가지 이유로 발생할 수 있으므로, 이 글은 결코 포괄적인 안내서가 아니라 유용한 팁과 요령의 목록입니다.

#### 잠금 파일을 사용해 CI에 가까운 환경 만들기

`conda-lock`을 사용하면 CI와 정확히 같은 conda 및 pip 패키지로 conda 환경을 만들 수 있습니다. 예를 들어 다음 명령은 CI와 비슷한 `scikit-learn-doc`이라는 conda 환경을 만듭니다.

```console
$ conda-lock install -n scikit-learn-doc build_tools/circle/doc_linux-64_conda.lock
```

참고

이 방법은 CI 빌드와 같은 운영 체제를 사용하는 경우에만 동작합니다(잠금 파일의 `platform:`을 확인하세요). 예를 들어 앞의 명령은 Linux 컴퓨터에서만 동작합니다. 또한 `sklearn.show_versions()`에서 OpenBLAS가 보고하는 CPU 아키텍처처럼 CI 환경의 특수성에 더 묶여 있는 일부 문제는 이 방법으로 재현하지 못할 수 있습니다.

CI 빌드와 같은 운영 체제가 아니더라도 알맞은 환경 yaml 파일로 conda 환경을 만들 수 있습니다. 다만 관련 잠금 파일을 사용할 때만큼 CI 환경에 가깝지는 않습니다. 예를 들어 문서 빌드의 경우 다음과 같습니다.

```console
$ conda env create -n scikit-learn-doc -f build_tools/circle/doc_environment.yml -y
```

여러 가지 이유로 CI와 정확히 같은 패키지 버전을 얻지 못할 수 있습니다. 예를 들면 다음과 같습니다.

- `main` 브랜치에서 잠금 파일이 마지막으로 갱신된 시점과 `conda create` 명령을 실행하는 시점 사이에 일부 패키지의 새 릴리스가 나왔을 수 있습니다. 언제든 잠금 파일의 버전을 확인하고, 문제를 재현하는 데 도움이 될 것 같은 특정 패키지의 버전을 직접 지정해 볼 수 있습니다.
- 운영 체제에 따라 기본으로 설치되는 패키지가 다를 수 있습니다. 예를 들어 numpy를 설치할 때의 기본 BLAS 라이브러리는 Linux에서는 OpenBLAS이고 Windows에서는 MKL입니다.

또한 문제가 특정 운영 체제에서만 발생할 수도 있으며, 이 경우 재현할 유일한 방법은 CI 빌드와 같은 운영 체제를 사용하는 것입니다.

## valgrind로 Cython의 메모리 오류 디버깅하기

python/numpy의 내장 메모리 관리는 비교적 견고하지만, 일부 루틴에서는 성능 저하를 일으킬 수 있습니다. 이 때문에 scikit-learn의 고성능 코드 상당 부분은 cython으로 작성되어 있습니다. 하지만 이런 성능 향상에는 대가가 따릅니다. cython 코드에서는, 특히 포인터 연산에 크게 의존하는 상황에서 메모리 버그가 생기기 매우 쉽습니다.

메모리 오류는 여러 가지 방식으로 나타날 수 있습니다. 가장 디버깅하기 쉬운 것은 대개 세그먼테이션 오류와 그와 관련된 glibc 오류입니다. 초기화되지 않은 변수는 추적하기 어려운 예기치 않은 동작을 일으킬 수 있습니다. 이런 종류의 오류를 디버깅할 때 매우 유용한 도구가 [valgrind](https://valgrind.org)입니다.

Valgrind는 다양한 코드에서 메모리 오류를 추적할 수 있는 명령줄 도구입니다. 다음 단계를 따르세요.

1. 시스템에 [valgrind](https://valgrind.org)를 설치합니다.
2. python valgrind 억제 파일을 내려받습니다: [valgrind-python.supp](https://github.com/python/cpython/blob/master/Misc/valgrind-python.supp).
3. [README.valgrind](https://github.com/python/cpython/blob/master/Misc/README.valgrind) 파일의 지침에 따라 python 억제 설정을 사용자 지정합니다. 그렇게 하지 않으면 자신의 코드가 아니라 python 인터프리터와 관련된 불필요한 출력이 나옵니다.
4. 다음과 같이 valgrind를 실행합니다.

   ```console
   $ valgrind -v --suppressions=valgrind-python.supp python my_test_script.py
   ```

결과는 모든 메모리 관련 오류의 목록이며, cython이 .pyx 파일에서 생성한 C 코드의 줄을 참조합니다. .c 파일에서 참조된 줄을 살펴보면 .pyx 소스 파일의 대응하는 위치를 나타내는 주석을 볼 수 있습니다. 이 출력에서 메모리 오류의 원인에 대한 단서를 얻을 수 있기를 바랍니다.

valgrind와 다양한 옵션에 관한 자세한 내용은 [valgrind 웹사이트](https://valgrind.org)의 튜토리얼과 문서를 참고하세요.

## x86_64 컴퓨터에서 ARM64 플랫폼용으로 빌드하고 테스트하기

ARM 기반 컴퓨터는 모바일, 엣지 또는 그 밖의 저전력 배포(예를 들어 Scaleway나 AWS Graviton 같은 클라우드 포함)의 대상으로 인기가 있습니다.

다음은 x86_64 호스트 노트북이나 워크스테이션에서 ARM 관련 버그나 테스트 실패를 재현하기 위한 로컬 개발 환경을 설정하는 지침입니다. 편의를 위해 docker를 사용한 QEMU 사용자 모드 에뮬레이션을 기반으로 합니다(<https://github.com/multiarch/qemu-user-static> 참고).

참고

다음 지침은 ARM64를 예로 들지만, Docker 이미지와 Miniforge 경로를 알맞게 바꾸면 ppc64le에도 적용됩니다.

호스트 파일 시스템에 폴더를 준비하고 필요한 도구와 소스 코드를 내려받습니다.

```console
$ mkdir arm64
$ pushd arm64
$ wget https://github.com/conda-forge/miniforge/releases/latest/download/Miniforge3-Linux-aarch64.sh
$ git clone https://github.com/scikit-learn/scikit-learn.git
```

docker를 사용해 QEMU 사용자 모드를 설치하고, `/io` 마운트 지점 아래에서 공유 폴더에 접근할 수 있는 ARM64v8 컨테이너를 실행합니다.

```console
$ docker run --rm --privileged multiarch/qemu-user-static --reset -p yes
$ docker run -v `pwd`:/io --rm -it arm64v8/ubuntu /bin/bash
```

컨테이너에서 ARM64(일명 aarch64) 아키텍처용 miniforge3를 설치합니다.

```console
$ bash Miniforge3-Linux-aarch64.sh
$ # Choose to install miniforge3 under: `/io/miniforge3`
```

새 컨테이너를 다시 시작할 때마다 이전에 `/io/miniforge3` 아래에 설치한 conda 환경을 다시 초기화해야 합니다.

```console
$ /io/miniforge3/bin/conda init
$ source /root/.bashrc
```

`/root` 홈 폴더는 일시적인 docker 컨테이너의 일부이기 때문입니다. 반면 `/io` 아래에 저장된 모든 파일과 디렉터리는 유지됩니다.

그런 다음 평소처럼 scikit-learn을 빌드할 수 있습니다(평소처럼 apt나 conda로 컴파일러 도구와 의존성을 설치해야 합니다). 에뮬레이션 계층 때문에 scikit-learn을 빌드하는 데 시간이 많이 걸리지만, scikit-learn 폴더를 `/io` 마운트 지점 아래에 두면 한 번만 하면 됩니다.

그런 다음 pytest를 사용해 디버깅하려는 모듈의 테스트만 실행합니다.

## Meson 빌드 백엔드

scikit-learn 1.5.0부터 빌드 도구로 meson-python을 사용합니다. Meson은 scikit-learn과 PyData 생태계에 새로 도입된 도구입니다. 여러 다른 패키지에서 사용하고 있으며, 이들은 Meson이 무엇이고 어떻게 동작하는지에 관한 좋은 안내서를 작성해 두었습니다.

- [pandas 설정 문서](https://pandas.pydata.org/docs/development/contributing_environment.html#step-3-build-and-install-pandas): pandas의 설정은 scikit-learn과 비슷합니다(spin이나 dev.py는 없음).
- [scipy Meson 문서](https://scipy.github.io/devdocs/building/understanding_meson.html)는 Meson이 내부에서 어떻게 동작하는지에 관한 배경을 더 자세히 설명합니다.
