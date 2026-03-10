/**
 * BMI计算工具函数
 */

export interface BMIResult {
    bmi: number
    category: string
    color: string
    advice: string
}

export function calculateBMI(height: number, weight: number): number {
    if (!height || !weight || height <= 0 || weight <= 0) {
        return 0
    }
    const heightInMeters = height / 100
    const bmi = weight / (heightInMeters * heightInMeters)
    return Number(bmi.toFixed(1))
}

export function getBMICategory(bmi: number): BMIResult {
    if (bmi === 0) {
        return { bmi, category: '未知', color: '#999999', advice: '请输入身高体重数据' }
    }
    if (bmi < 18.5) {
        return { bmi, category: '偏瘦', color: '#52C41A', advice: '建议适当增加营养摄入，进行增肌锻炼' }
    } else if (bmi >= 18.5 && bmi < 24) {
        return { bmi, category: '正常', color: '#52C41A', advice: '保持良好的生活习惯，继续坚持' }
    } else if (bmi >= 24 && bmi < 28) {
        return { bmi, category: '偏胖', color: '#FAAD14', advice: '建议控制饮食，增加运动量' }
    } else {
        return { bmi, category: '肥胖', color: '#F5222D', advice: '建议制定科学的减肥计划，必要时咨询医生' }
    }
}

export function getIdealWeightRange(height: number): { min: number; max: number } {
    if (!height || height <= 0) {
        return { min: 0, max: 0 }
    }
    const heightInMeters = height / 100
    return {
        min: Number((18.5 * heightInMeters * heightInMeters).toFixed(1)),
        max: Number((24 * heightInMeters * heightInMeters).toFixed(1))
    }
}
