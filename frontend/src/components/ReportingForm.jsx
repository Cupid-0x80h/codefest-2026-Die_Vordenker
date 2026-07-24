import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './ui/Button'
import { Card, CardContent } from './ui/Card'
import { Input } from './ui/Input'
import { Label } from './ui/Label'
import { Textarea } from './ui/Textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select'
import { Badge } from './ui/Badge'
import { Progress } from './ui/Progress'
import { Shield, FileText, Camera, Mic, CheckCircle, ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'

const categories = [
  { en: 'I paid a bribe', ne: 'मैले घुस दिएँ', value: 'paid_bribe' },
  { en: 'I refused to pay', ne: 'मैले घुस दिन अस्वीकार गरेँ', value: 'refused_bribe' },
  { en: 'I witnessed corruption', ne: 'मैले भ्रष्टाचार देखेँ', value: 'witnessed' },
  { en: 'System worked properly', ne: 'प्रणाली राम्रोसँग काम गर्यो', value: 'positive' },
  { en: 'Corruption prevented', ne: 'भ्रष्टाचार रोकियो', value: 'prevented' },
]

const departments = [
  { en: 'Passport Office', ne: 'राहदानी कार्यालय', value: 'passport' },
  { en: 'Land Revenue Office', ne: 'मालपोत कार्यालय', value: 'land_revenue' },
  { en: 'Traffic Police', ne: 'ट्राफिक प्रहरी', value: 'traffic' },
  { en: 'Municipality', ne: 'नगरपालिका', value: 'municipality' },
  { en: 'Education Department', ne: 'शिक्षा विभाग', value: 'education' },
  { en: 'Health Department', ne: 'स्वास्थ्य विभाग', value: 'health' },
  { en: 'Customs Office', ne: 'भन्सार कार्यालय', value: 'customs' },
  { en: 'Other', ne: 'अन्य', value: 'other' },
]

const districts = [
  'Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara', 'Chitwan', 'Jhapa',
  'Morang', 'Sunsari', 'Dhanusha', 'Mahottari', 'Sarlahi', 'Rautahat',
  'Bara', 'Parsa', 'Makwanpur', 'Sindhuli', 'Ramechhap', 'Dolakha', 'Sindhupalchok', 'Kavrepalanchok',
]

const anonymityOptions = [
  {
    value: 'full',
    title: { en: 'Completely Anonymous', ne: 'पूर्ण रूपमा गुमनाम' },
    description: { en: 'No contact information required. Maximum privacy protection.', ne: 'कुनै सम्पर्क जानकारी आवश्यक छैन। अधिकतम गोपनीयता सुरक्षा।' },
    icon: EyeOff,
  },
  {
    value: 'partial',
    title: { en: 'Partial Anonymity', ne: 'आंशिक गुमनामता' },
    description: { en: 'Contact info encrypted, only accessible to verified investigators.', ne: 'सम्पर्क जानकारी एन्क्रिप्ट गरिएको, केवल प्रमाणित अनुसन्धानकर्ताहरूलाई पहुँचयोग्य।' },
    icon: Eye,
  },
  {
    value: 'identified',
    title: { en: 'Identified Reporter', ne: 'पहिचान गरिएको रिपोर्टर' },
    description: { en: 'Willing to be contacted directly for follow-up and verification.', ne: 'फलोअप र प्रमाणीकरणका लागि प्रत्यक्ष सम्पर्क गर्न इच्छुक।' },
    icon: Shield,
  },
]

const contactMethods = [
  { value: 'email', label: { en: 'Email', ne: 'इमेल' } },
  { value: 'phone', label: { en: 'Phone', ne: 'फोन' } },
  { value: 'viber', label: { en: 'Viber', ne: 'भाइबर' } },
  { value: 'whatsapp', label: { en: 'WhatsApp', ne: 'व्हाट्सएप' } },
]

export function ReportingForm() {
  const { i18n, t } = useTranslation()
  const [language] = useState(() => i18n.resolvedLanguage === 'np' ? 'ne' : 'en')
  const [currentStep, setCurrentStep] = useState(1)
  const [reportData, setReportData] = useState({
    category: '',
    department: '',
    location: '',
    district: '',
    amount: '',
    description: '',
    evidence: [],
    anonymityLevel: 'full',
    contactMethod: '',
    contactInfo: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [reportId, setReportId] = useState(null)
  const [errors, setErrors] = useState({})

  const totalSteps = 5
  const progress = (currentStep / totalSteps) * 100
  const isNepali = language === 'ne'

  const validateStep = (step) => {
    const newErrors = {}
    if (step === 1 && !reportData.category) newErrors.category = t('report.error.category')
    if (step === 2 && (!reportData.department || !reportData.district)) {
      if (!reportData.department) newErrors.department = t('report.error.department')
      if (!reportData.district) newErrors.district = t('report.error.district')
    }
    if (step === 3 && !reportData.description.trim()) newErrors.description = t('report.error.description')
    if (step === 4 && reportData.anonymityLevel !== 'full' && (!reportData.contactMethod || !reportData.contactInfo)) {
      if (!reportData.contactMethod) newErrors.contactMethod = t('report.error.contactMethod')
      if (!reportData.contactInfo) newErrors.contactInfo = t('report.error.contactInfo')
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    const id = `BD-${Date.now().toString().slice(-6)}`
    setReportId(id)
    setIsSubmitting(false)
    setCurrentStep(totalSteps + 1)
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">{t('report.step1.title')}</h2>
              <p className="text-muted-foreground">{t('report.step1.description')}</p>
            </div>
            <div className="grid gap-4" role="radiogroup" aria-label={t('report.step1.ariaLabel')}>
              {categories.map((category) => (
                <Card
                  key={category.value}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    reportData.category === category.value ? 'ring-2 ring-forest border-forest' : ''
                  }`}
                  onClick={() => setReportData({ ...reportData, category: category.value })}
                  role="radio"
                  aria-checked={reportData.category === category.value}
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setReportData({ ...reportData, category: category.value })}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-4 h-4 rounded-full border-2 ${
                          reportData.category === category.value ? 'bg-forest border-forest' : 'border-muted-foreground'
                        }`}
                      />
                      <span className="font-medium">{isNepali ? category.ne : category.en}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {errors.category && <p className="text-sm text-red-600" role="alert">{errors.category}</p>}
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">{t('report.step2.title')}</h2>
              <p className="text-muted-foreground">{t('report.step2.description')}</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="department">{t('report.step2.department')}</Label>
                <Select
                  value={reportData.department}
                  onValueChange={(value) => setReportData({ ...reportData, department: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('report.step2.departmentPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept.value} value={dept.value}>
                        {isNepali ? dept.ne : dept.en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.department && <p className="text-sm text-red-600" role="alert">{errors.department}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="district">{t('report.step2.district')}</Label>
                <Select
                  value={reportData.district}
                  onValueChange={(value) => setReportData({ ...reportData, district: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('report.step2.districtPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((district) => (
                      <SelectItem key={district} value={district}>{district}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.district && <p className="text-sm text-red-600" role="alert">{errors.district}</p>}
              </div>

              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="location">{t('report.step2.location')}</Label>
                <Input
                  id="location"
                  placeholder={t('report.step2.locationPlaceholder')}
                  value={reportData.location}
                  onChange={(e) => setReportData({ ...reportData, location: e.target.value })}
                />
              </div>

              {(reportData.category === 'paid_bribe' || reportData.category === 'refused_bribe') && (
                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="amount">{t('report.step2.amount')}</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder={t('report.step2.amountPlaceholder')}
                    value={reportData.amount}
                    onChange={(e) => setReportData({ ...reportData, amount: e.target.value })}
                  />
                </div>
              )}
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">{t('report.step3.title')}</h2>
              <p className="text-muted-foreground">{t('report.step3.description')}</p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">{t('report.step3.description')}</Label>
                <Textarea
                  id="description"
                  placeholder={t('report.step3.descriptionPlaceholder')}
                  className="min-h-32"
                  value={reportData.description}
                  onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
                />
                {errors.description && <p className="text-sm text-red-600" role="alert">{errors.description}</p>}
              </div>

              <div className="space-y-4">
                <Label>{t('report.step3.evidence')}</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button variant="outline" className="h-24 flex-col bg-transparent" type="button">
                    <Camera className="h-6 w-6 mb-2" />
                    <span className="text-sm">{t('report.step3.photo')}</span>
                  </Button>
                  <Button variant="outline" className="h-24 flex-col bg-transparent" type="button">
                    <FileText className="h-6 w-6 mb-2" />
                    <span className="text-sm">{t('report.step3.document')}</span>
                  </Button>
                  <Button variant="outline" className="h-24 flex-col bg-transparent" type="button">
                    <Mic className="h-6 w-6 mb-2" />
                    <span className="text-sm">{t('report.step3.voice')}</span>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">{t('report.step3.evidenceNote')}</p>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">{t('report.step4.title')}</h2>
              <p className="text-muted-foreground">{t('report.step4.description')}</p>
            </div>
            <div className="space-y-6">
              <div className="space-y-4">
                <Label>{t('report.step4.anonymity')}</Label>
                <div className="space-y-3">
                  {anonymityOptions.map((option) => (
                    <Card
                      key={option.value}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        reportData.anonymityLevel === option.value ? 'ring-2 ring-forest border-forest' : ''
                      }`}
                      onClick={() => setReportData({ ...reportData, anonymityLevel: option.value })}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <div
                            className={`w-4 h-4 rounded-full border-2 mt-1 ${
                              reportData.anonymityLevel === option.value ? 'bg-forest border-forest' : 'border-muted-foreground'
                            }`}
                          />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <option.icon className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{isNepali ? option.title.ne : option.title.en}</span>
                            </div>
                            <p className="text-sm text-muted-foreground">{isNepali ? option.description.ne : option.description.en}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {reportData.anonymityLevel !== 'full' && (
                <div className="space-y-4">
                  <Label>{t('report.step4.contactMethod')}</Label>
                  <Select
                    value={reportData.contactMethod}
                    onValueChange={(value) => setReportData({ ...reportData, contactMethod: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('report.step4.contactMethodPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      {contactMethods.map((method) => (
                        <SelectItem key={method.value} value={method.value}>
                          {isNepali ? method.label.ne : method.label.en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.contactMethod && <p className="text-sm text-red-600" role="alert">{errors.contactMethod}</p>}

                  {reportData.contactMethod && (
                    <div className="space-y-2">
                      <Label htmlFor="contactInfo">
                        {reportData.contactMethod === 'email'
                          ? t('report.step4.email')
                          : t('report.step4.phone')}
                      </Label>
                      <Input
                        id="contactInfo"
                        type={reportData.contactMethod === 'email' ? 'email' : 'tel'}
                        placeholder={
                          reportData.contactMethod === 'email'
                            ? t('report.step4.emailPlaceholder')
                            : t('report.step4.phonePlaceholder')
                        }
                        value={reportData.contactInfo}
                        onChange={(e) => setReportData({ ...reportData, contactInfo: e.target.value })}
                      />
                      {errors.contactInfo && <p className="text-sm text-red-600" role="alert">{errors.contactInfo}</p>}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">{t('report.step5.title')}</h2>
              <p className="text-muted-foreground">{t('report.step5.description')}</p>
            </div>

            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">{t('report.step5.category')}</Label>
                    <p className="font-medium">
                      {categories.find((c) => c.value === reportData.category)?.[isNepali ? 'ne' : 'en']}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">{t('report.step5.department')}</Label>
                    <p className="font-medium">
                      {departments.find((d) => d.value === reportData.department)?.[isNepali ? 'ne' : 'en']}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">{t('report.step5.district')}</Label>
                    <p className="font-medium">{reportData.district}</p>
                  </div>
                  {reportData.amount && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">{t('report.step5.amount')}</Label>
                      <p className="font-medium">NPR {Number(reportData.amount).toLocaleString()}</p>
                    </div>
                  )}
                </div>

                {reportData.description && (
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">{t('report.step5.description')}</Label>
                    <p className="text-sm mt-1 p-3 bg-muted rounded-md">{reportData.description}</p>
                  </div>
                )}

                <div>
                  <Label className="text-sm font-medium text-muted-foreground">{t('report.step5.privacy')}</Label>
                  <Badge variant="secondary" className="ml-2">
                    {reportData.anonymityLevel === 'full'
                      ? isNepali ? 'पूर्ण रूपमा गुमनाम' : 'Completely Anonymous'
                      : reportData.anonymityLevel === 'partial'
                        ? isNepali ? 'आंशिक गुमनामता' : 'Partial Anonymity'
                        : isNepali ? 'पहिचान गरिएको रिपोर्टर' : 'Identified Reporter'}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-start space-x-3 p-4 bg-muted/50 rounded-lg">
              <Shield className="h-5 w-5 text-forest mt-0.5" />
              <div className="text-sm">
                <p className="font-medium mb-1">{t('report.step5.safetyTitle')}</p>
                <p className="text-muted-foreground">{t('report.step5.safetyDescription')}</p>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  if (reportId) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="text-center">
          <CardContent className="p-8">
            <CheckCircle className="h-16 w-16 text-chart-5 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">{t('report.success.title')}</h2>
            <p className="text-muted-foreground mb-6">{t('report.success.description')}</p>

            <div className="bg-muted p-4 rounded-lg mb-6">
              <Label className="text-sm font-medium text-muted-foreground">{t('report.success.reportId')}</Label>
              <p className="text-lg font-mono font-bold text-forest">{reportId}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('report.success.saveId')}</p>
            </div>

            <div className="space-y-3">
              <Button className="w-full" onClick={() => window.open(`/track/${reportId}`, '_blank')}>
                {t('report.success.track')}
              </Button>
              <Button variant="outline" className="w-full bg-transparent" onClick={() => {
                setReportId(null)
                setReportData({
                  category: '', department: '', location: '', district: '', amount: '',
                  description: '', evidence: [], anonymityLevel: 'full', contactMethod: '', contactInfo: ''
                })
                setCurrentStep(1)
              }}>
                {t('report.success.another')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold">{t('report.title')}</h1>
          <Badge variant="outline">
            {t('report.step', { current: currentStep, total: totalSteps })}
          </Badge>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <Card>
        <CardContent className="p-8">{renderStep()}</CardContent>
      </Card>

      <div className="flex justify-between mt-6">
        <Button variant="outline" onClick={handlePrevious} disabled={currentStep === 1}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('report.previous')}
        </Button>

        {currentStep === totalSteps ? (
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !reportData.category || !reportData.department}
            className="min-w-32"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                {t('report.submitting')}
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                {t('report.submit')}
              </>
            )}
          </Button>
        ) : (
          <Button
            onClick={handleNext}
            disabled={
              (currentStep === 1 && !reportData.category) ||
              (currentStep === 2 && (!reportData.department || !reportData.district))
            }
          >
            {t('report.next')}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  )
}