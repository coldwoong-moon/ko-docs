<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_check.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip check

## 사용법

Unix/macOSWindows

```python
python -m pip check [options]
```

```python
py -m pip check [options]
```

## 설명

설치된 패키지의 의존성이 호환되는지 확인합니다.

## 예시

1. 모든 의존성이 호환되는 경우:

   Unix/macOSWindows

   ```console
   $ python -m pip check
   No broken requirements found.
   $ echo $?
   0
   ```

   ```console
   C:\> py -m pip check
   No broken requirements found.
   C:\> echo %errorlevel%
   0
   ```
2. 패키지가 누락된 경우:

   Unix/macOSWindows

   ```console
   $ python -m pip check
   pyramid 1.5.2 requires WebOb, which is not installed.
   $ echo $?
   1
   ```

   ```console
   C:\> py -m pip check
   pyramid 1.5.2 requires WebOb, which is not installed.
   C:\> echo %errorlevel%
   1
   ```
3. 패키지의 버전이 잘못된 경우:

   Unix/macOSWindows

   ```console
   $ python -m pip check
   pyramid 1.5.2 has requirement WebOb>=1.3.1, but you have WebOb 0.8.
   $ echo $?
   1
   ```

   ```console
   C:\> py -m pip check
   pyramid 1.5.2 has requirement WebOb>=1.3.1, but you have WebOb 0.8.
   C:\> echo %errorlevel%
   1
   ```
