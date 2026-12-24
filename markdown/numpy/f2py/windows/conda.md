<!-- 원문: https://numpy.org/doc/stable/f2py/windows/conda.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Windows에서의 F2PY와 Conda

편의상, 관리자 권한 없이 도구를 설치하는 데 사용할 수 있는 `scoop`이 있다고 추가로 가정합니다.

```powershell
Invoke-Expression (New-Object System.Net.WebClient).DownloadString('https://get.scoop.sh')
```

이제 `conda` 환경을 설정합니다.

```powershell
scoop install miniconda3
# For conda activate / deactivate in powershell
conda install -n root -c pscondaenvs pscondaenvs
Powershell -c Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
conda init powershell
# Open a new shell for the rest
```

`conda`는 `msys2`에서 패키지를 가져오지만, 사용자 경험이 상당히 달라 별도로 설명할 필요가 있습니다.
