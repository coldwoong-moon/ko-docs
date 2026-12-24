<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_uninstall.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip uninstall

## 사용법

Unix/macOSWindows

```python
python -m pip uninstall [options] <package> ...
python -m pip uninstall [options] -r <requirements file> ...
```

```python
py -m pip uninstall [options] <package> ...
py -m pip uninstall [options] -r <requirements file> ...
```

## 설명

패키지를 제거합니다.

pip은 설치된 패키지 대부분을 제거할 수 있습니다. 알려진 예외는 다음과 같습니다.

- `python setup.py install`로 설치한 순수 distutils 패키지. 어떤 파일이 설치되었는지 판단할 메타데이터를 남기지 않습니다.
- `python setup.py develop`으로 설치한 스크립트 래퍼.

## 옵션

**-r, --requirement <file>**
  주어진 요구 사항 파일에 나열된 모든 패키지를 제거합니다. 이 옵션은 여러 번 사용할 수 있습니다.

  (환경 변수: `PIP_REQUIREMENT`)

**-y, --yes**
  제거 시 삭제 확인을 요청하지 않습니다.

  (환경 변수: `PIP_YES`)

**--root-user-action <root_user_action>**
  pip을 루트 사용자로 실행할 때의 동작 [warn, ignore] (기본값: warn)

  (환경 변수: `PIP_ROOT_USER_ACTION`)

**--break-system-packages**
  pip이 EXTERNALLY-MANAGED Python 설치를 수정하도록 허용합니다

  (환경 변수: `PIP_BREAK_SYSTEM_PACKAGES`)

## 예시

1. 패키지를 제거합니다.

   Unix/macOSWindows

   ```console
   $ python -m pip uninstall simplejson
   Uninstalling simplejson:
      /home/me/env/lib/python3.9/site-packages/simplejson
      /home/me/env/lib/python3.9/site-packages/simplejson-2.2.1-py3.9.egg-info
   Proceed (Y/n)? y
      Successfully uninstalled simplejson
   ```

   ```console
   C:\> py -m pip uninstall simplejson
   Uninstalling simplejson:
      /home/me/env/lib/python3.9/site-packages/simplejson
      /home/me/env/lib/python3.9/site-packages/simplejson-2.2.1-py3.9.egg-info
   Proceed (Y/n)? y
      Successfully uninstalled simplejson
   ```
