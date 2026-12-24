<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_freeze.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip freeze

## 사용법

Unix/macOSWindows

```python
python -m pip freeze [options]
```

```python
py -m pip freeze [options]
```

## 설명

설치된 패키지를 요구 사항 형식으로 출력합니다.

패키지는 대소문자를 구분하지 않고 정렬된 순서로 나열됩니다.

참고

기본적으로 `pip freeze`는 출력이 프로젝트의 의존성에 집중되도록 부트스트랩 패키징 도구를 생략합니다. Python **3.11 이하**에서는 `pip`, `setuptools`, `wheel`, `distribute`를 제외하고, Python **3.12 이상**에서는 `pip`만 제외합니다. 전체 환경의 스냅샷이 필요하면 `--all`을 사용하여 이러한 패키지를 포함하세요. `pip freeze`는 설치된 것을 보고할 뿐, 잠금 파일이나 해결기 결과를 계산하지 **않습니다**.

## 옵션

**-r, --requirement <file>**
  출력을 생성할 때 주어진 요구 사항 파일의 순서와 주석을 사용합니다. 이 옵션은 여러 번 사용할 수 있습니다.

  (환경 변수: `PIP_REQUIREMENT`)

**-l, --local**
  전역 접근 권한이 있는 virtualenv인 경우 전역으로 설치된 패키지를 출력하지 않습니다.

  (환경 변수: `PIP_LOCAL`)

**--user**
  user-site에 설치된 패키지만 출력합니다.

  (환경 변수: `PIP_USER`)

**--path <path>**
  패키지를 나열할 때 지정한 설치 경로로 제한합니다(여러 번 사용할 수 있음).

  (환경 변수: `PIP_PATH`)

**--all**
  다음 패키지를 출력에서 생략하지 않습니다: pip

  (환경 변수: `PIP_ALL`)

**--exclude-editable**
  편집 가능한 패키지를 출력에서 제외합니다.

  (환경 변수: `PIP_EXCLUDE_EDITABLE`)

**--exclude <package>**
  지정한 패키지를 출력에서 제외합니다

  (환경 변수: `PIP_EXCLUDE`)

## 예시

1. 요구 사항 파일에 적합한 출력을 생성합니다.

   Unix/macOSWindows

   ```console
   $ python -m pip freeze
   docutils==0.11
   Jinja2==2.7.2
   MarkupSafe==0.19
   Pygments==1.6
   Sphinx==1.2.2
   ```

   ```console
   C:\> py -m pip freeze
   docutils==0.11
   Jinja2==2.7.2
   MarkupSafe==0.19
   Pygments==1.6
   Sphinx==1.2.2
   ```
2. 요구 사항 파일을 생성한 다음 다른 환경에서 그 파일로 설치합니다.

   Unix/macOSWindows

   ```shell
   env1/bin/python -m pip freeze > requirements.txt
   env2/bin/python -m pip install -r requirements.txt
   ```

   ```shell
   env1\bin\python -m pip freeze > requirements.txt
   env2\bin\python -m pip install -r requirements.txt
   ```

## “Permission denied:” 오류 해결하기

이 섹션의 목적은 `pip freeze`에서 [“Permission denied” 오류](https://github.com/pypa/pip/issues/8418)를 만난 사용자에게 실용적인 제안을 제공하는 것입니다.

이 오류는 예를 들어 명령이 다른 사용자용으로만 설치되어 있고 현재 사용자에게 다른 사용자의 명령을 실행할 권한이 없을 때 발생합니다.

이 문제를 해결하려면 다음 중 하나를 시도할 수 있습니다.

- 자신을 위해 명령을 설치합니다(예: 홈 디렉터리에).
- 시스템 관리자에게 모든 사용자가 이 명령을 사용할 수 있게 해 달라고 요청합니다.
- 자신의 환경에서 PATH 변수를 확인하고 수정합니다.
- 이 명령의 [ACL(접근 제어 목록)](https://en.wikipedia.org/wiki/Access-control_list)을 확인합니다.
