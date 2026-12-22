Electron temperatures and abundances of the JWST sample
=======================================================

Gimenez-Alcazar, A., Amorin, R., Vilchez, J. M. 2026, A&A 715, A40
https://doi.org/10.1051/0004-6361/202660477   arXiv:2605.05327

286 entries, sorted by redshift. The CSV and FITS files hold the same table.
Empty cells mean the quantity could not be derived.

Notes
- Four galaxies observed by two programmes appear twice: same objid,
  different file.
- log(N/O) and He/H are given only where [N II] 6584 and He I 5876 reach
  S/N >= 2. The S/N columns allow a stricter cut.
- Uncertainties are 1 sigma, from the Monte Carlo runs described in the paper.
- Spectra: DAWN JWST Archive, https://dawn-cph.github.io/dja/

Columns
  objid           DJA object number
  srcid           Source ID within the programme
  field           DJA reduction root (field and programme)
  file            DJA NIRSpec spectrum file name
  ra              Right ascension (J2000) [deg]
  dec             Declination (J2000) [deg]
  z               Spectroscopic redshift
  sn_oiii4363     S/N of [O III] 4363
  c_hbeta         Extinction coefficient c(Hbeta); negative values set to 0
  ne              Electron density used, from [S II] 6717,6731; 300 where undetected, 100 and 1000 at the plateaus [cm-3]
  te_oiii         Electron temperature T[O III], direct method [K]
  te_oiii_errlo   Lower uncertainty on te_oiii [K]
  te_oiii_errhi   Upper uncertainty on te_oiii [K]
  te_oii          Electron temperature T[O II], from T[O III] [K]
  te_oii_errlo    Lower uncertainty on te_oii [K]
  te_oii_errhi    Upper uncertainty on te_oii [K]
  oh              12+log(O/H), direct method
  oh_errlo        Lower uncertainty on oh
  oh_errhi        Upper uncertainty on oh
  no              log(N/O); blank where S/N([N II] 6584) < 2
  no_errlo        Lower uncertainty on no
  no_errhi        Upper uncertainty on no
  heh             He/H by number; blank where S/N(He I 5876) < 2
  heh_errlo       Lower uncertainty on heh
  heh_errhi       Upper uncertainty on heh
  sn_nii6584      S/N of [N II] 6584
  sn_hei5876      S/N of He I 5876
  logmstar        log stellar mass [Msun]
  logmstar_err    Uncertainty on logmstar [dex]
  mstar_src       cigale (this work) or the published catalogue used
